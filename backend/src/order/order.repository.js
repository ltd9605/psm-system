import { randomInt, randomUUID } from "node:crypto";
import pool from "../config/database.js";
import { AppError } from "../utils/AppError.js";

export async function getConnection() {
  return await pool.getConnection();
}

export async function findOrderForUpdate(id, connection) {
  const [rows] = await connection.query(
    `SELECT id, customer_id, employee_id, status, total_amount
     FROM orders WHERE id = ? FOR UPDATE`,
    [id],
  );
  return rows[0] ?? null;
}

export async function restoreOrderStock(id, connection) {
  const [items] = await connection.query(
    `SELECT product_id, quantity FROM order_items
     WHERE order_id = ? ORDER BY product_id FOR UPDATE`,
    [id],
  );
  if (items.length === 0) {
    throw new AppError("Order has no inventory items", 409);
  }
  for (const item of items) {
    if (!Number.isSafeInteger(item.quantity) || item.quantity <= 0) {
      throw new AppError("Order contains an invalid inventory quantity", 409);
    }
    const [result] = await connection.query(
      `UPDATE products SET quantity = quantity + ? WHERE id = ?`,
      [item.quantity, item.product_id],
    );
    if (result.affectedRows !== 1) {
      throw new AppError("Order product not found", 409);
    }
  }
}

export async function findOrders(filters = {}) {
  const { search, status, customerId, employeeId, startDate, endDate, limit, offset } = filters;

  let sql = `
        SELECT
            o.id,
            o.order_code,
            o.customer_id,
            o.employee_id,
            o.customer_name,
            o.customer_phone,
            o.shipping_address,
            o.status,
            o.total_amount,
            o.created_at,
            o.confirmed_at,
            o.completed_at,
            o.cancelled_at,
            o.cancel_reason,
            c.full_name AS customer_account_name,
            e.full_name AS employee_name
        FROM orders o
        LEFT JOIN customers c ON o.customer_id = c.id
        LEFT JOIN employees e ON o.employee_id = e.id
        WHERE 1=1
    `;

  const params = [];

  if (search) {
    sql += ` AND (o.order_code LIKE ? OR o.customer_name LIKE ? OR o.customer_phone LIKE ?)`;
    params.push(`%${search}%`, `%${search}%`, `%${search}%`);
  }

  if (status) {
    sql += ` AND o.status = ?`;
    params.push(status);
  }

  if (customerId) {
    sql += ` AND o.customer_id = ?`;
    params.push(Number(customerId));
  }

  if (employeeId) {
    sql += ` AND o.employee_id = ?`;
    params.push(Number(employeeId));
  }

  if (startDate) {
    sql += ` AND o.created_at >= ?`;
    params.push(startDate);
  }
  if (endDate) {
    sql += ` AND o.created_at < DATE_ADD(?, INTERVAL 1 DAY)`;
    params.push(endDate);
  }

  sql += ` ORDER BY o.created_at DESC`;

  if (limit) {
    sql += ` LIMIT ?`;
    params.push(Number(limit));
  }

  if (offset) {
    sql += ` OFFSET ?`;
    params.push(Number(offset));
  }

  const [rows] = await pool.query(sql, params);
  return rows;
}

export async function findOrderById(id, connection = pool) {
  const [rows] = await connection.query(
    `
        SELECT
            o.id,
            o.order_code,
            o.customer_id,
            o.employee_id,
            o.customer_name,
            o.customer_phone,
            o.shipping_address,
            o.status,
            o.total_amount,
            o.created_at,
            o.confirmed_at,
            o.completed_at,
            o.cancelled_at,
            o.cancel_reason,
            c.full_name AS customer_account_name,
            e.full_name AS employee_name
        FROM orders o
        LEFT JOIN customers c ON o.customer_id = c.id
        LEFT JOIN employees e ON o.employee_id = e.id
        WHERE o.id = ?
        LIMIT 1
        `,
    [id],
  );

  if (rows.length === 0) return null;

  const order = rows[0];
  const [items] = await connection.query(
    `SELECT product_id, product_name, quantity, unit_price, subtotal
     FROM order_items WHERE order_id = ?`,
    [id],
  );
  order.items = items;
  return order;
}

export async function withOrderTransaction(work) {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const result = await work(connection);
    await connection.commit();
    return result;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

export async function lockActiveCustomerForOrder(customerId, connection) {
  const [rows] = await connection.query(
    `SELECT id, full_name, phone, address FROM customers WHERE id = ? AND status = 'ACTIVE'
     AND (username IS NULL OR username <> 'walkin-pos') FOR UPDATE`,
    [customerId],
  );
  if (!rows.length) throw new AppError("Customer not found", 404);
  return rows[0];
}

// The caller keeps the transaction open for any channel-specific work, such as clearing a cart.
export async function placeOrder(order, connection, { checkout = false } = {}) {
  const quantities = new Map();
  for (const item of order.items) {
    const productId = Number(item.product_id);
    quantities.set(productId, (quantities.get(productId) || 0) + Number(item.quantity));
  }

  const unavailableStatus = checkout ? 409 : 400;
  const lines = [];
  let totalCents = 0n;
  for (const [productId, quantity] of [...quantities].sort(([a], [b]) => a - b)) {
    const [rows] = await connection.query(
      `SELECT p.name, p.price, p.quantity, p.status,
       (SELECT b.status FROM brands b WHERE b.id = p.brand_id) AS brand_status
       FROM products p WHERE p.id = ? FOR UPDATE`,
      [productId],
    );
    const product = rows[0];
    if (!product) throw new AppError(`Product ${productId} not found`, 404);
    if (product.status !== "ACTIVE" || (checkout && product.brand_status !== "ACTIVE")) {
      throw new AppError(`Product ${product.name} is not available`, unavailableStatus);
    }
    if (product.quantity < quantity) {
      throw new AppError(`Not enough stock for product ${product.name}`, unavailableStatus);
    }

    const priceCents = BigInt(product.price.replace(".", ""));
    if (priceCents < 0n) throw new AppError("Product price is invalid", 409);
    const subtotalCents = priceCents * BigInt(quantity);
    totalCents += subtotalCents;
    // orders.total_amount and order_items.subtotal are both DECIMAL(15,2).
    if (totalCents > 999_999_999_999_999n) {
      throw new AppError("Order total exceeds the supported amount", 409);
    }
    lines.push({
      productId, productName: product.name, quantity, unitPrice: product.price,
      subtotal: decimalAmount(subtotalCents),
    });
  }

  const orderId = await insertPendingOrder(order, decimalAmount(totalCents), connection);

  for (const line of lines) {
    await connection.query(
      `INSERT INTO order_items
       (order_id, product_id, product_name, quantity, unit_price, subtotal)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [orderId, line.productId, line.productName, line.quantity, line.unitPrice, line.subtotal],
    );
    await connection.query(
      `UPDATE products SET quantity = quantity - ? WHERE id = ?`,
      [line.quantity, line.productId],
    );
  }
  return orderId;
}

function decimalAmount(cents) {
  return `${cents / 100n}.${String(cents % 100n).padStart(2, "0")}`;
}

async function insertPendingOrder(order, totalAmount, connection) {
  for (let attempt = 1; ; attempt++) {
    const orderCode = order.order_code ?? `ORD-${randomInt(0,99999)}`;
    try {
      const [result] = await connection.query(
        `INSERT INTO orders
         (order_code, customer_id, employee_id, customer_name, customer_phone,
          shipping_address, status, total_amount)
         VALUES (?, ?, ?, ?, ?, ?, 'PENDING', ?)`,
        [
          orderCode,
          order.customer_id,
          order.employee_id,
          order.customer_name,
          order.customer_phone,
          order.shipping_address,
          totalAmount,
        ],
      );
      return result.insertId;
    } catch (error) {
      if (error.code !== "ER_DUP_ENTRY" || order.order_code != null || attempt === 3) throw error;
    }
  }
}

export function createOrderWithItems(order, connection) {
  const place = async (connection) => {
    const customerId = order.customer_id == null ? null : Number(order.customer_id);
    const customer = customerId === null ? null : await lockActiveCustomerForOrder(customerId, connection);

    return placeOrder({
      order_code: order.order_code,
      customer_id: customerId,
      employee_id: order.employee_id || null,
      customer_name: order.customer_name || customer?.full_name || "Khách lẻ",
      customer_phone: order.customer_phone || customer?.phone || null,
      shipping_address: order.shipping_address || "",
      items: order.items,
    }, connection);
  };
  return connection ? place(connection) : withOrderTransaction(place);
}

export async function updateOrder(id, order, connection = pool) {
  const fields = [];
  const params = [];

  const allowedFields = [
    "customer_name",
    "customer_phone",
    "shipping_address",
    "status",
    "employee_id",
    "confirmed_at",
    "completed_at",
    "cancelled_at",
    "cancel_reason",
  ];

  for (const key of allowedFields) {
    if (order[key] !== undefined) {
      fields.push(`${key} = ?`);
      params.push(order[key]);
    }
  }

  if (fields.length === 0) {
    return 0; // No fields to update
  }

  const sql = `UPDATE orders SET ${fields.join(", ")} WHERE id = ?`;
  params.push(id);

  const [result] = await connection.query(sql, params);
  return result.affectedRows;
}

export async function getOrderStats(filters = {}) {
  const { startDate, endDate } = filters;
  const params = [];
  const inPeriod = (column) => {
    const conditions = [];
    if (startDate) {
      conditions.push(`${column} >= ?`);
      params.push(startDate);
    }
    if (endDate) {
      conditions.push(`${column} < DATE_ADD(?, INTERVAL 1 DAY)`);
      params.push(endDate);
    }
    return conditions.length ? conditions.join(" AND ") : "1=1";
  };
  const sql = `
    SELECT
      COUNT(CASE WHEN ${inPeriod("created_at")} THEN id END) AS total_orders,
      COALESCE(SUM(CASE WHEN status = 'COMPLETED' AND ${inPeriod("completed_at")} THEN 1 ELSE 0 END), 0) AS completed_orders,
      COALESCE(SUM(CASE WHEN status = 'PENDING' AND ${inPeriod("created_at")} THEN 1 ELSE 0 END), 0) AS pending_orders,
      COALESCE(SUM(CASE WHEN status = 'CONFIRMED' AND ${inPeriod("confirmed_at")} THEN 1 ELSE 0 END), 0) AS confirmed_orders,
      COALESCE(SUM(CASE WHEN status = 'CANCELLED' AND ${inPeriod("cancelled_at")} THEN 1 ELSE 0 END), 0) AS cancelled_orders,
      COALESCE(SUM(CASE WHEN status = 'COMPLETED' AND ${inPeriod("completed_at")} THEN total_amount ELSE 0 END), 0) AS total_revenue,
      COALESCE(SUM(CASE WHEN status = 'COMPLETED' AND completed_at IS NULL THEN 1 ELSE 0 END), 0) AS undated_completed_orders,
      COALESCE(SUM(CASE WHEN status = 'COMPLETED' AND completed_at IS NULL THEN total_amount ELSE 0 END), 0) AS undated_completed_amount
    FROM orders`;

  const [rows] = await pool.query(sql, params);
  return rows[0];
}
