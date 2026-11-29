import pool from "../config/database.js";

export async function findProducts(filters, options = {}) {
  const { search, minPrice, maxPrice, brandId, limit, offset } = filters;
  const { includeInactive = false } = options;

  let sql = `
        SELECT
            p.id,
            p.name,
            p.storage,
            p.p_color,
            p.description,
            p.price,
            p.quantity,
            p.image_url,
            p.status,

            b.id AS brand_id,
            b.name AS brand_name

        FROM products p

        JOIN brands b
            ON p.brand_id = b.id

        WHERE ${includeInactive ? "p.status IN ('ACTIVE', 'INACTIVE')" : "p.status = 'ACTIVE' AND b.status = 'ACTIVE'"}
    `;

  const params = [];

  // Search by product name
  if (search) {
    sql += `
            AND (p.name LIKE ? OR b.name LIKE ?)
        `;

    params.push(`%${search}%`, `%${search}%`);
  }

  // Minimum price
  if (minPrice !== undefined) {
    sql += `
            AND p.price >= ?
        `;

    params.push(Number(minPrice));
  }

  // Maximum price
  if (maxPrice !== undefined) {
    sql += `
            AND p.price <= ?
        `;

    params.push(Number(maxPrice));
  }

  // Brand filter
  if (brandId) {
    sql += `
            AND p.brand_id = ?
        `;

    params.push(Number(brandId));
  }

  const where = sql.slice(sql.indexOf("FROM products p"));
  const [counts] = await pool.query(`SELECT COUNT(*) AS total ${where}`, params);
  sql += `
        ORDER BY p.created_at DESC, p.id DESC
        LIMIT ? OFFSET ?
    `;
  params.push(limit, offset);

  const [rows] = await pool.query(sql, params);

  return { products: rows, total: Number(counts[0].total) };
}
export async function findProductById(id, { publicOnly = false } = {}) {
  const [rows] = await pool.query(
    `
        SELECT p.id, p.brand_id, b.name AS brand_name, p.name, p.storage, p.p_color,
               p.description, p.price, p.quantity, p.image_url, p.status, p.created_at
        FROM products p JOIN brands b ON b.id = p.brand_id
        WHERE p.id = ? ${publicOnly ? "AND p.status = 'ACTIVE' AND b.status = 'ACTIVE'" : ""}
        LIMIT 1
        `,
    [id],
  );

  return rows[0] ?? null;
}
export async function findBrandById(id) {
  const [rows] = await pool.query(
    `
        SELECT id, name
        FROM brands
        WHERE id = ?
        LIMIT 1
        `,
    [id],
  );

  return rows[0] ?? null;
}
export async function createProduct(product) {
  const {
    brandId,
    name,
    storage,
    color,
    description,
    price,
    quantity,
    imageUrl,
    status,
  } = product;

  const [result] = await pool.query(
    `
        INSERT INTO products (
            brand_id,
            name,
            storage,
            p_color,
            description,
            price,
            quantity,
            image_url,
            status
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `,
    [
      brandId,
      name,
      storage || null,
      color || null,
      description || null,
      price,
      quantity,
      imageUrl || null,
      status,
    ],
  );

  return result.insertId;
}
export async function updateProduct(id, product) {
  const columns = { brandId: "brand_id", name: "name", storage: "storage", color: "p_color",
    description: "description", price: "price", quantity: "quantity", imageUrl: "image_url", status: "status" };
  const keys = Object.keys(columns).filter((key) => product[key] !== undefined);
  if (!keys.length) return 0;
  const [result] = await pool.query(
    `UPDATE products SET ${keys.map((key) => `${columns[key]} = ?`).join(", ")} WHERE id = ? AND status <> 'DELETED'`,
    [...keys.map((key) => product[key]), id],
  );

  return result.affectedRows;
}

export async function getProductQuantity(id) {
  const [rows] = await pool.query(
    `SELECT p.quantity FROM products p JOIN brands b ON b.id = p.brand_id
     WHERE p.id = ? AND p.status = 'ACTIVE' AND b.status = 'ACTIVE' LIMIT 1`,
    [id],
  );
  return rows[0] ?? null;
}
export async function softDeleteProduct(id) {
  const [result] = await pool.query(
    `
        UPDATE products
        SET status = 'DELETED'
        WHERE id = ? AND status IN ('ACTIVE', 'INACTIVE')
        `,
    [id],
  );

  return result.affectedRows;
}
