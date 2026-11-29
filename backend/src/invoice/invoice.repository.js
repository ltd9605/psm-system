import pool from "../config/database.js";

export async function findInvoices(filters = {}) {
  const { search, orderId, employeeId, limit, offset } = filters;

  let sql = `
        SELECT
            i.id,
            i.invoice_code,
            i.order_id,
            i.employee_id,
            i.total_amount,
            i.created_at,
            e.full_name AS employee_name
        FROM invoices i
        LEFT JOIN employees e ON i.employee_id = e.id
        WHERE 1=1
    `;

  const params = [];

  if (search) {
    sql += ` AND i.invoice_code LIKE ?`;
    params.push(`%${search}%`);
  }

  if (orderId) {
    sql += ` AND i.order_id = ?`;
    params.push(Number(orderId));
  }

  if (employeeId) {
    sql += ` AND i.employee_id = ?`;
    params.push(Number(employeeId));
  }

  if (filters.startDate) {
    sql += ` AND i.created_at >= ?`;
    params.push(filters.startDate);
  }

  if (filters.endDate) {
    sql += ` AND i.created_at < DATE_ADD(?, INTERVAL 1 DAY)`;
    params.push(filters.endDate);
  }

  sql += ` ORDER BY i.created_at DESC`;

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

export async function findInvoiceById(id) {
  const [rows] = await pool.query(
    `
        SELECT
            i.id,
            i.invoice_code,
            i.order_id,
            i.employee_id,
            i.total_amount,
            i.created_at,
            e.full_name AS employee_name
        FROM invoices i
        LEFT JOIN employees e ON i.employee_id = e.id
        WHERE i.id = ?
        LIMIT 1
        `,
    [id],
  );

  return rows[0] ?? null;
}

export async function findInvoiceByOrderId(orderId, connection = pool) {
  const [rows] = await connection.query(
    `SELECT id FROM invoices WHERE order_id = ? LIMIT 1`,
    [orderId],
  );
  return rows[0] ?? null;
}

export async function createInvoice(invoice, connection = pool, completedAt = null) {
  const { invoice_code, order_id, employee_id, total_amount } = invoice;

  const [result] = await connection.query(
    `
        INSERT INTO invoices (
            invoice_code,
            order_id,
            employee_id,
            total_amount,
            created_at
        )
        VALUES (?, ?, ?, ?, COALESCE(?, CURRENT_TIMESTAMP))
        `,
    [invoice_code, order_id, employee_id, total_amount, completedAt],
  );

  return result.insertId;
}
