import pool from "../config/database.js";
import { AppError } from "../utils/AppError.js";
import { lockActiveCustomerForOrder, placeOrder, withOrderTransaction } from "../order/order.repository.js";

export async function findCustomers(filters = {}) {
  const { search, limit, offset } = filters;

  let sql = `
        SELECT
            id,
            full_name,
            username,
            phone,
            email,
            address,
            created_at,
            updated_at
        FROM customers
        WHERE status = 'ACTIVE' AND (username IS NULL OR username <> 'walkin-pos')
    `;

  const params = [];

  if (search) {
    sql += ` AND (full_name LIKE ? OR username LIKE ? OR phone LIKE ? OR email LIKE ?)`;
    params.push(`%${search}%`, `%${search}%`, `%${search}%`, `%${search}%`);
  }

  sql += ` ORDER BY created_at DESC`;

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

export async function findCustomerById(id) {
  const [rows] = await pool.query(
    `
        SELECT
            id,
            full_name,
            username,
            phone,
            email,
            address,
            created_at,
            updated_at
        FROM customers
        WHERE id = ? AND status = 'ACTIVE' AND (username IS NULL OR username <> 'walkin-pos')
        LIMIT 1
        `,
    [id],
  );

  return rows[0] ?? null;
}

export async function updateCustomer(id, customer) {
  const allowed = ["full_name", "username", "phone", "email", "address", "password"];
  const keys = allowed.filter((key) => customer[key] !== undefined);
  if (!keys.length) return 0;
  const [result] = await pool.query(
    `UPDATE customers SET ${keys.map((key) => `${key} = ?`).join(", ")} WHERE id = ? AND status = 'ACTIVE'`,
    [...keys.map((key) => customer[key]), id],
  );
  return result.affectedRows;
}

export async function deleteCustomer(id) {
  const [result] = await pool.query(`UPDATE customers SET status = 'DELETED' WHERE id = ? AND status = 'ACTIVE'`, [id]);

  return result.affectedRows;
}

export async function getCartByCustomerId(customerId) {
  const [rows] = await pool.query(
    `SELECT id, customer_id FROM carts WHERE customer_id = ? LIMIT 1`,
    [customerId],
  );
  return rows[0] ?? null;
}

export async function createCart(customerId) {
  const [result] = await pool.query(
    `INSERT INTO carts (customer_id)
     SELECT c.id FROM customers c WHERE c.id = ? AND c.status = 'ACTIVE'
     AND (c.username IS NULL OR c.username <> 'walkin-pos')
     ON DUPLICATE KEY UPDATE id = LAST_INSERT_ID(carts.id)`,
    [customerId],
  );
  if (!result.affectedRows) throw new AppError("Customer not found", 404);
  return result.insertId;
}

export async function getCartItem(cartId, productId) {
  const [rows] = await pool.query(
    `SELECT id, cart_id, product_id, quantity FROM cart_items WHERE cart_id = ? AND product_id = ? LIMIT 1`,
    [cartId, productId],
  );
  return rows[0] ?? null;
}

export async function addCartItem(cartId, productId, quantity, connection = pool) {
  const [result] = await connection.query(
    `INSERT INTO cart_items (cart_id, product_id, quantity) VALUES (?, ?, ?)`,
    [cartId, productId, quantity],
  );
  return result.insertId;
}

export async function updateCartItemQuantity(cartItemId, newQuantity, connection = pool) {
  const [result] = await connection.query(
    `UPDATE cart_items SET quantity = ? WHERE id = ?`,
    [newQuantity, cartItemId],
  );
  return result.affectedRows;
}

export async function removeCartItem(cartItemId) {
  const [result] = await pool.query(`DELETE FROM cart_items WHERE id = ?`, [
    cartItemId,
  ]);
  return result.affectedRows;
}

export async function setCartItem(customerId, productId, quantity, increment) {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const [customers] = await connection.query(
      `SELECT id FROM customers WHERE id = ? AND status = 'ACTIVE'
       AND (username IS NULL OR username <> 'walkin-pos') FOR UPDATE`, [customerId],
    );
    if (!customers.length) throw new AppError("Customer not found", 404);
    const [carts] = await connection.query(`SELECT id FROM carts WHERE customer_id = ? FOR UPDATE`, [customerId]);
    let cartId = carts[0]?.id;
    if (!cartId) {
      if (!increment) throw new AppError("Cart not found", 404);
      const [result] = await connection.query(`INSERT INTO carts (customer_id) VALUES (?)`, [customerId]);
      cartId = result.insertId;
    }
    const [products] = await connection.query(
      `SELECT p.id, p.quantity, p.status,
       (SELECT b.status FROM brands b WHERE b.id = p.brand_id) AS brand_status
       FROM products p WHERE p.id = ? FOR UPDATE`, [productId],
    );
    const product = products[0];
    if (!product) throw new AppError("Product not found", 404);
    if (product.status !== "ACTIVE" || product.brand_status !== "ACTIVE") {
      throw new AppError("Product is not available", 409);
    }
    const [items] = await connection.query(
      `SELECT id, quantity FROM cart_items WHERE cart_id = ? AND product_id = ? FOR UPDATE`, [cartId, productId],
    );
    const item = items[0];
    if (!increment && !item) throw new AppError("Product not in cart", 400);
    const newQuantity = increment ? (item?.quantity || 0) + quantity : quantity;
    if (!Number.isSafeInteger(newQuantity) || newQuantity < 1 || newQuantity > 999) {
      throw new AppError("Cart quantity must be between 1 and 999", 400);
    }
    if (newQuantity > product.quantity) throw new AppError("Not enough stock", 409);
    if (item) await updateCartItemQuantity(item.id, newQuantity, connection);
    else await addCartItem(cartId, productId, newQuantity, connection);
    await connection.commit();
    return { message: item ? "Cart item quantity updated" : "Product added to cart", cartId, productId, quantity: newQuantity };
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

export async function getCartWithItems(customerId) {
  const [cartRows] = await pool.query(
    `SELECT id, customer_id, created_at, updated_at FROM carts WHERE customer_id = ? LIMIT 1`,
    [customerId],
  );

  if (cartRows.length === 0) return null;
  const cart = cartRows[0];

  const [itemRows] = await pool.query(
    `
        SELECT 
            ci.id AS cart_item_id,
            ci.product_id,
            ci.quantity,
            p.name AS product_name,
            p.price,
            p.image_url,
            p.status,
            p.quantity AS stock_quantity
        FROM cart_items ci
        JOIN products p ON ci.product_id = p.id
        WHERE ci.cart_id = ?
        `,
    [cart.id],
  );

  cart.items = itemRows;
  return cart;
}

export function createOrderFromCart(customer, cart, shippingAddress) {
  return withOrderTransaction(async (connection) => {
    const activeCustomer = await lockActiveCustomerForOrder(customer.id, connection);
    const [cartRows] = await connection.query(
      `SELECT id FROM carts WHERE id = ? AND customer_id = ? FOR UPDATE`,
      [cart.id, activeCustomer.id],
    );
    if (cartRows.length === 0) {
      throw new AppError("Cart not found", 404);
    }
    const [items] = await connection.query(
      `SELECT product_id, quantity FROM cart_items
       WHERE cart_id = ? ORDER BY product_id FOR UPDATE`,
      [cart.id],
    );
    if (items.length === 0) {
      throw new AppError("Cart is empty", 400);
    }
    for (const item of items) {
      if (!Number.isSafeInteger(item.quantity) || item.quantity <= 0) {
        throw new AppError("Cart quantity must be a positive integer", 400);
      }
    }

    const orderId = await placeOrder({
      customer_id: activeCustomer.id,
      employee_id: null,
      customer_name: activeCustomer.full_name,
      customer_phone: activeCustomer.phone,
      shipping_address: shippingAddress || activeCustomer.address,
      items,
    }, connection, { checkout: true });

    await connection.query(`DELETE FROM cart_items WHERE cart_id = ?`, [cart.id]);
    return orderId;
  });
}

export async function getCustomerOrders(customerId, status) {
  let sql = `
        SELECT 
            id, order_code, status, total_amount, 
            created_at, confirmed_at, completed_at, cancelled_at, cancel_reason,
            shipping_address
        FROM orders 
        WHERE customer_id = ?
    `;
  const params = [customerId];

  if (status) {
    sql += ` AND status = ?`;
    params.push(status);
  }
  sql += ` ORDER BY created_at DESC`;

  const [rows] = await pool.query(sql, params);
  return rows;
}

export async function getCustomerOrderById(customerId, orderId) {
  const [orderRows] = await pool.query(
    `
        SELECT 
            id, order_code, status, total_amount, 
            created_at, confirmed_at, completed_at, cancelled_at, 
            shipping_address, employee_id, cancel_reason
        FROM orders 
        WHERE id = ? AND customer_id = ?
        LIMIT 1
        `,
    [orderId, customerId],
  );

  if (orderRows.length === 0) return null;
  const order = orderRows[0];

  const [itemRows] = await pool.query(
    `
        SELECT 
            product_id, product_name, quantity, unit_price, subtotal
        FROM order_items 
        WHERE order_id = ?
        `,
    [orderId],
  );

  order.items = itemRows;
  return order;
}
