import assert from "node:assert/strict";
import crypto, { randomBytes } from "node:crypto";
import { once } from "node:events";
import { readFile } from "node:fs/promises";
import { syncBuiltinESMExports } from "node:module";
import test from "node:test";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import mysql from "mysql2/promise";

// Run against a disposable local MySQL instance. For example:
// PSM_TEST_MYSQL_SOCKET=/path/to/mysql.sock PSM_TEST_MYSQL_USER=root npm test
// Or use PSM_TEST_MYSQL_PORT for loopback TCP. PSM_TEST_MYSQL_PASSWORD is optional.
// PSM_TEST_REQUIRE_MYSQL=1 makes a missing test database configuration fail.
const socketPath = process.env.PSM_TEST_MYSQL_SOCKET;
const port = process.env.PSM_TEST_MYSQL_PORT;
const user = process.env.PSM_TEST_MYSQL_USER;
const required = process.env.PSM_TEST_REQUIRE_MYSQL === "1";
const hasDatabase = Boolean(socketPath || port || user || process.env.PSM_TEST_MYSQL_PASSWORD);

function databaseOptions() {
  assert.ok(user && Boolean(socketPath) !== Boolean(port),
    "Set PSM_TEST_MYSQL_USER and exactly one of PSM_TEST_MYSQL_SOCKET or PSM_TEST_MYSQL_PORT");
  if (port) assert.match(port, /^[0-9]+$/);
  if (port) assert.ok(Number(port) >= 1 && Number(port) <= 65_535, "Invalid test MySQL port");
  return {
    host: "127.0.0.1",
    ...(socketPath ? { socketPath } : { port: Number(port) }),
    user,
    password: process.env.PSM_TEST_MYSQL_PASSWORD ?? "",
  };
}

test("Sales APIs and transactions on isolated MySQL", {
  skip: !hasDatabase && !required ? "Set PSM_TEST_MYSQL_SOCKET or PSM_TEST_MYSQL_PORT and PSM_TEST_MYSQL_USER to run this suite" : false,
  timeout: 60_000,
}, async (t) => {
  const options = databaseOptions();
  const database = "psm_test_" + randomBytes(8).toString("hex");
  const setup = await mysql.createConnection({ ...options, connectTimeout: 5_000 });
  let pool;
  let server;
  t.after(async () => {
    try {
      if (server) {
        await new Promise((resolve, reject) => {
          server.close((error) => error ? reject(error) : resolve());
          server.closeIdleConnections?.();
        });
      }
    } finally {
      try { await pool?.end(); }
      finally { await setup.end(); }
    }
  });

  // Always create a fresh schema. A pre-existing schema is never selected for testing.
  await setup.query("CREATE DATABASE ?? CHARACTER SET utf8mb4", [database]);
  await setup.query("USE ??", [database]);
  const schema = await readFile(new URL("../../database/db.sql", import.meta.url), "utf8");
  for (const sql of schema.split(";")) {
    if (sql.trim()) await setup.query(sql);
  }

  const secret = randomBytes(32).toString("hex");
  Object.assign(process.env, {
    NODE_ENV: "test",
    DB_HOST: "127.0.0.1",
    DB_PORT: "1",
    DB_USER: "test",
    DB_PASSWORD: "",
    DB_NAME: database,
    JWT_SECRET: secret,
  });
  const createPool = mysql.createPool;
  let app;
  try {
    mysql.createPool = (config) => {
      pool = createPool({ ...config, ...options, database, connectTimeout: 5_000 });
      return pool;
    };
    ({ default: app } = await import("../src/app.js"));
    assert.ok(pool, "App did not use the test pool");
  } finally {
    mysql.createPool = createPool;
  }
  server = app.listen(0, "127.0.0.1");
  await once(server, "listening");
  const base = "http://127.0.0.1:" + server.address().port + "/api";

  const actor = (userType, userId) => jwt.sign({ userType, userId }, secret, { expiresIn: "5m" });
  const customer = actor("CUSTOMER", 1);
  const otherCustomer = actor("CUSTOMER", 2);
  const employee = actor("EMPLOYEE", 1);
  const manager = actor("EMPLOYEE", 2);
  const admin = actor("EMPLOYEE", 3);

  async function request(path, { method = "GET", token, body, v2 = false } = {}) {
    const response = await fetch(base + path, {
      method,
      headers: {
        ...(token && { Authorization: "Bearer " + token }),
        ...(v2 && { "X-PSM-API-Version": "2" }),
        ...(body !== undefined && { "Content-Type": "application/json" }),
      },
      ...(body !== undefined && { body: JSON.stringify(body) }),
      signal: AbortSignal.timeout(8_000),
    });
    return { status: response.status, body: await response.json(), headers: response.headers };
  }

  const query = async (sql, params) => (await pool.query(sql, params))[0];
  const row = async (sql, params) => (await query(sql, params))[0];
  const stock = async (id) => (await row("SELECT quantity FROM products WHERE id = ?", [id])).quantity;
  const invoices = (id) => query("SELECT * FROM invoices WHERE order_id = ?", [id]);
  const order = (id) => row("SELECT * FROM orders WHERE id = ?", [id]);
  const sale = (productId, values = {}) => request("/orders", {
    method: "POST", token: employee,
    body: {
      order_code: "TEST-" + randomBytes(8).toString("hex"),
      items: [{ product_id: productId, quantity: 1 }],
      ...values,
    },
  });
  const action = (id, name, body) => request(`/orders/${id}/${name}`, {
    method: "PUT", token: employee, body,
  });
  const add = (id, quantity, owner = 1) => request(`/customers/${owner}/cart`, {
    method: "POST", token: owner === 1 ? customer : otherCustomer, body: { productId: id, quantity },
  });
  const checkout = (owner = 1, body = {}) => request(`/customers/${owner}/checkout`, {
    method: "POST", token: owner === 1 ? customer : otherCustomer, body,
  });

  const password = "Local-Test-Password-123";
  const hash = await bcrypt.hash(password, 10);
  await query("INSERT INTO roles (id, name) VALUES (25, 'EMPLOYEE'), (37, 'MANAGER'), (91, 'ADMIN')");
  await query(`INSERT INTO employees (id, full_name, username, password, status, role_id)
    VALUES (1, 'Employee', 'employee', ?, 'ACTIVE', 25),
           (2, 'Manager', 'manager', ?, 'ACTIVE', 37),
           (3, 'Admin', 'admin', ?, 'ACTIVE', 91)`, [hash, hash, hash]);
  await query(`INSERT INTO customers (id, full_name, username, password, phone)
    VALUES (1, 'First customer', 'customer1', ?, '0900000001'),
           (2, 'Second customer', 'customer2', ?, '0900000002')`, [hash, hash]);
  await query("INSERT INTO brands (id, name, status) VALUES (1, 'Test brand', 'ACTIVE')");
  async function product(quantity = 10, price = 1250) {
    const result = await query(
      "INSERT INTO products (brand_id, name, price, quantity, status) VALUES (1, 'Test phone', ?, ?, 'ACTIVE')",
      [price, quantity],
    );
    return result.insertId;
  }

  await t.test("The real app connects to MySQL and the health check remains usable", async () => {
    // More requests than the configured pool capacity of ten connections.
    for (let index = 0; index < 12; index++) {
      assert.equal((await request("/health")).status, 200);
    }
  });

  await t.test("Login authenticates with bcrypt, and an existing staff token follows the database role and status", async () => {
    assert.equal((await request("/employees")).status, 401);
    assert.equal((await request("/employees", { token: customer })).status, 403);
    const login = await request("/auth/employee/login", {
      method: "POST", body: { username: "admin", password },
    });
    assert.equal(login.status, 200);
    const token = login.body.data.token;
    assert.equal((await request("/employees", { token })).status, 200);
    await query("UPDATE employees SET role_id = 25 WHERE id = 3");
    assert.equal((await request("/employees", { token })).status, 403);
    await query("UPDATE employees SET status = 'INACTIVE' WHERE id = 3");
    assert.equal((await request("/auth/me", { token })).status, 401);
    await query("UPDATE employees SET status = 'ACTIVE', role_id = 91 WHERE id = 3");
  });

  await t.test("Registration hashes passwords and enforces unique usernames", async () => {
    const body = { fullName: "New customer", username: "new_customer", password, phone: "0900000003" };
    const register = () => request("/auth/customer/register", { method: "POST", body });
    const results = await Promise.all([register(), register()]);
    assert.deepEqual(results.map(({ status }) => status).sort(), [201, 409]);
    assert.equal(Object.hasOwn(results.find(({ status }) => status === 201).body.data, "password"), false);
    const stored = await row("SELECT password FROM customers WHERE username = ?", [body.username]);
    assert.notEqual(stored.password, password);
    assert.equal(await bcrypt.compare(password, stored.password), true);
  });

  await t.test("V2 keeps the same selling rules across customer, employee and manager APIs", async () => {
    const id = await product(4, "199.99");
    const newAccount = await request("/auth/customer/register", {
      v2: true, method: "POST",
      body: { full_name: "V2 buyer", username: "v2_buyer", password, phone: "0900000006" },
    });
    assert.equal(newAccount.status, 201);
    const customerId = newAccount.body.data.id;
    const login = await request("/auth/customer/login", {
      v2: true, method: "POST", body: { username: "v2_buyer", password },
    });
    assert.equal(login.status, 200);
    assert.equal(login.body.data.user.full_name, "V2 buyer");
    assert.equal(Object.hasOwn(login.body.data.user, "fullName"), false);
    const buyerToken = login.body.data.token;
    assert.equal((await request(`/customers/${customerId}`, {
      v2: true, method: "PATCH", token: buyerToken, body: { address: "Test address" },
    })).body.data.address, "Test address");
    const catalog = await request("/products?brand_id=1&limit=2", { v2: true });
    assert.equal(catalog.status, 200);
    assert.ok(Array.isArray(catalog.body.data));
    assert.ok(Object.hasOwn(catalog.body.pagination, "total_pages"));
    assert.equal((await request("/products?brand_id=1&brandId=1", { v2: true })).body.error.code, "VALIDATION_ERROR");
    const malformed = await request("/orders/0", { v2: true, token: employee });
    assert.equal(malformed.status, 400);
    assert.deepEqual(malformed.body.error.details, [{ field: "order_id", code: "INVALID_INTEGER" }]);
    assert.equal((await request(`/customers/${customerId}/cart`, {
      v2: true, method: "POST", token: buyerToken, body: { product_id: id, quantity: 2 },
    })).status, 200);
    const checkout = await request(`/customers/${customerId}/checkout`, {
      v2: true, method: "POST", token: buyerToken, body: {},
    });
    assert.equal(checkout.status, 200);
    const orderId = checkout.body.data.order_id;
    assert.equal(await stock(id), 2);
    const hidden = await request(`/orders/${orderId}`, { v2: true, token: otherCustomer });
    assert.equal(hidden.status, 404);
    assert.equal(hidden.body.error.code, "NOT_FOUND");
    assert.equal((await request(`/orders/${orderId}`, {
      v2: true, method: "PATCH", token: employee, body: { status: "CONFIRMED" },
    })).status, 400);
    const edited = await request(`/orders/${orderId}`, {
      v2: true, method: "PATCH", token: employee, body: { shipping_address: "New address" },
    });
    assert.equal(edited.body.data.shipping_address, "New address");
    assert.equal(edited.body.data.employee_id, null);
    for (const [action, status] of [["approve", "CONFIRMED"], ["complete", "COMPLETED"]]) {
      const result = await request(`/orders/${orderId}/${action}`, { v2: true, method: "PUT", token: employee });
      assert.equal(result.status, 200);
      assert.equal(result.body.data.status, status);
      assert.equal(result.body.data.employee_id, 1);
      assert.equal(result.body.data.employee_name, "Employee");
    }
    const read = await request(`/invoices?order_id=${orderId}`, { v2: true, token: manager });
    assert.equal(read.status, 200);
    assert.equal(read.body.data.length, 1);
    assert.equal(read.body.data[0].total_amount, "399.98");
    const stats = await request("/orders/stats?start_date=2020-01-01", { v2: true, token: manager });
    assert.equal(stats.status, 200);
    assert.ok(Number(stats.body.data.total_revenue) >= 399.98);
    const legacy = await request(`/orders/${orderId}`, { token: employee });
    assert.equal(legacy.body.id, orderId);
    assert.equal(Object.hasOwn(legacy.body, "data"), false);
  });

  await t.test("Checkout rechecks product availability and uses database prices and snapshots", async () => {
    const id = await product(3);
    assert.equal((await request("/customers/1/cart", { token: otherCustomer })).status, 403);
    assert.equal((await add(id, 1.5)).status, 400);
    assert.equal((await add(id, "2")).status, 200);
    assert.equal((await add(id, 2)).status, 409);
    await query("UPDATE products SET status = 'INACTIVE' WHERE id = ?", [id]);
    assert.equal((await checkout()).status, 409);
    assert.equal(await stock(id), 3);
    assert.equal((await request("/customers/1/cart", { token: customer })).body.items.length, 1);

    await query("UPDATE products SET status = 'ACTIVE' WHERE id = ?", [id]);
    const result = await checkout(1, { shipping_address: "Fixture address", total_amount: 1 });
    assert.equal(result.status, 200);
    const orderId = result.body.orderId;
    assert.equal((await request(`/orders/${orderId}`, { token: otherCustomer })).status, 404);
    assert.equal((await request(`/orders/${orderId}`, { token: customer })).status, 200);
    assert.equal(Number((await order(orderId)).total_amount), 2500);
    const item = await row("SELECT * FROM order_items WHERE order_id = ?", [orderId]);
    assert.equal(item.product_name, "Test phone");
    assert.equal(Number(item.unit_price), 1250);
    assert.equal(await stock(id), 1);
    assert.deepEqual((await request("/customers/1/cart", { token: customer })).body.items, []);
  });

  await t.test("POS guest has no customer account and the employee and price come from trusted sources", async () => {
    const id = await product();
    const before = await row("SELECT COUNT(*) AS count FROM customers");
    const guest = await sale(id, {
      customer_id: null, customer_name: "Walk-in", customer_phone: "0900000004",
      employee_id: 3, total_amount: 1,
    });
    assert.equal(guest.status, 201);
    const stored = await order(guest.body.id);
    assert.equal(stored.customer_id, null);
    assert.equal(stored.customer_name, "Walk-in");
    assert.equal(stored.customer_phone, "0900000004");
    assert.equal(stored.employee_id, 1);
    assert.equal(Number(stored.total_amount), 1250);
    assert.deepEqual(await row("SELECT COUNT(*) AS count FROM customers"), before);
  });

  await t.test("POS payment commits inventory and one invoice together, even with a repeated payment code", async () => {
    const productId = await product(2, "0.29");
    const code = "POS-" + randomBytes(16).toString("hex");
    const pay = () => sale(productId, {
      order_code: code, complete_now: true, items: [{ product_id: productId, quantity: 2 }],
    });
    const responses = await Promise.all([pay(), pay()]);
    const created = responses.find(({ status }) => status === 201);
    assert.ok(created);
    assert.equal(created.body.status, "COMPLETED");
    assert.equal(created.body.total_amount, "0.58");
    assert.equal(created.body.items[0].subtotal, "0.58");
    const issued = await invoices(created.body.id);
    assert.equal(issued.length, 1);
    assert.equal(issued[0].total_amount, "0.58");
    assert.equal((await row("SELECT COUNT(*) AS count FROM orders WHERE order_code = ?", [code])).count, 1);
    assert.equal(await stock(productId), 0);
  });

  await t.test("A failed invoice rolls back POS creation and inventory together", async () => {
    const productId = await product(2);
    await query(`CREATE TRIGGER test_pos_invoice_failure BEFORE INSERT ON invoices FOR EACH ROW
      BEGIN IF EXISTS (SELECT id FROM orders WHERE id = NEW.order_id AND order_code = 'POS-INVOICE-FAILURE') THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Intentional POS invoice test failure';
      END IF; END`);
    const failed = await sale(productId, { order_code: "POS-INVOICE-FAILURE", complete_now: true });
    assert.equal(failed.status, 500);
    assert.deepEqual(failed.body, { error: "Internal Server Error" });
    assert.equal(await row("SELECT id FROM orders WHERE order_code = 'POS-INVOICE-FAILURE'"), undefined);
    assert.equal((await query("SELECT id FROM order_items WHERE product_id = ?", [productId])).length, 0);
    assert.equal(await stock(productId), 2);
  });

  await t.test("An order amount above the database range is rejected before changing stock", async () => {
    const productId = await product(2, "9999999999999.99");
    const overflow = await sale(productId, {
      complete_now: true, items: [{ product_id: productId, quantity: 2 }],
    });
    assert.equal(overflow.status, 409);
    assert.deepEqual(overflow.body, { error: "Order total exceeds the supported amount" });
    assert.equal(await stock(productId), 2);
    assert.equal((await query("SELECT id FROM order_items WHERE product_id = ?", [productId])).length, 0);
    const atLimit = await sale(productId, { complete_now: true });
    assert.equal(atLimit.status, 201);
    assert.equal(atLimit.body.total_amount, "9999999999999.99");
    assert.equal((await invoices(atLimit.body.id))[0].total_amount, "9999999999999.99");
  });

  await t.test("Checkout and POS cannot both purchase the last unit", async () => {
    const id = await product(1);
    assert.equal((await add(id, 1, 2)).status, 200);
    const [web, pos] = await Promise.all([checkout(2), sale(id)]);
    const results = [web.status, pos.status];
    assert.equal(results.filter((status) => [200, 201].includes(status)).length, 1);
    assert.equal(results.filter((status) => [400, 409].includes(status)).length, 1);
    assert.equal(await stock(id), 0);
    assert.equal((await query("SELECT id FROM order_items WHERE product_id = ?", [id])).length, 1);
    const cart = await request("/customers/2/cart", { token: otherCustomer });
    assert.equal(cart.body.items.length, web.status === 200 ? 0 : 1);
  });

  await t.test("Checkout rolls back partial stock updates and keeps the cart on failure", async () => {
    const first = await product(4);
    const second = await product(5);
    assert.equal((await add(first, 2)).status, 200);
    assert.equal((await add(second, 1)).status, 200);
    const before = await row("SELECT COUNT(*) AS count FROM orders");
    await query(`CREATE TRIGGER test_checkout_failure BEFORE UPDATE ON products FOR EACH ROW
      BEGIN IF OLD.id = ${Number(second)} AND NEW.quantity < OLD.quantity THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Intentional checkout test failure';
      END IF; END`);
    const result = await checkout();
    assert.equal(result.status, 500);
    assert.deepEqual(result.body, { error: "Internal Server Error" });
    assert.equal(await stock(first), 4);
    assert.equal(await stock(second), 5);
    assert.deepEqual(await row("SELECT COUNT(*) AS count FROM orders"), before);
    assert.equal((await query("SELECT id FROM order_items WHERE product_id IN (?, ?)", [first, second])).length, 0);
    const cart = await request("/customers/1/cart", { token: customer });
    assert.equal(cart.body.items.length, 2);
  });

  await t.test("Concurrent cancellation restores stock exactly once and prevents completion", async () => {
    const id = await product();
    const created = await sale(id, { customer_id: 1 });
    assert.equal(created.status, 201);
    const orderId = created.body.id;
    assert.equal((await action(orderId, "complete")).status, 409);
    const results = await Promise.all([
      action(orderId, "cancel", { cancel_reason: "Staff cancellation" }),
      request(`/customers/1/orders/${orderId}/cancel`, {
        method: "PUT", token: customer, body: { cancel_reason: "Customer cancellation" },
      }),
    ]);
    assert.deepEqual(results.map(({ status }) => status).sort(), [200, 409]);
    assert.equal((await order(orderId)).status, "CANCELLED");
    assert.equal(await stock(id), 10);
    assert.equal((await action(orderId, "complete")).status, 409);
    assert.deepEqual(await invoices(orderId), []);
  });

  await t.test("Concurrent completion records one invoice and completed orders cannot be cancelled", async () => {
    const created = await sale(await product());
    assert.equal(created.status, 201);
    const id = created.body.id;
    const approved = await request(`/orders/${id}/approve`, { method: "PUT", token: manager });
    assert.equal(approved.status, 200);
    assert.equal(approved.body.order.employee_id, created.body.employee_id);
    const results = await Promise.all([action(id, "complete"), action(id, "complete")]);
    assert.deepEqual(results.map(({ status }) => status).sort(), [200, 409]);
    const stored = await order(id);
    const issued = await invoices(id);
    assert.equal(stored.status, "COMPLETED");
    assert.equal(issued.length, 1);
    assert.equal(Number(issued[0].total_amount), Number(stored.total_amount));
    assert.deepEqual(issued[0].created_at, stored.completed_at);
    assert.equal((await action(id, "cancel", { cancel_reason: "Test cancellation" })).status, 409);
    assert.equal((await request("/invoices", { method: "POST", token: admin, body: { order_id: id } })).status, 405);
  });

  await t.test("An invoice insert failure rolls back order completion", async () => {
    const created = await sale(await product());
    assert.equal(created.status, 201);
    const id = created.body.id;
    assert.equal((await action(id, "approve")).status, 200);
    // The trigger is restricted to this order in the disposable schema.
    await query(`CREATE TRIGGER test_invoice_failure BEFORE INSERT ON invoices FOR EACH ROW
      BEGIN IF NEW.order_id = ${Number(id)} THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Intentional invoice test failure';
      END IF; END`);
    const result = await action(id, "complete");
    assert.equal(result.status, 500);
    assert.deepEqual(result.body, { error: "Internal Server Error" });
    assert.equal((await order(id)).status, "CONFIRMED");
    assert.equal((await order(id)).completed_at, null);
    assert.deepEqual(await invoices(id), []);
  });

  await t.test("Product validation and partial updates respect management roles", async () => {
    const id = await product();
    const patch = (token, body) => request(`/products/${id}`, { method: "PATCH", token, body });
    assert.equal((await patch(employee, { price: 1800 })).status, 403);
    assert.equal((await patch(manager, { quantity: -1 })).status, 400);
    assert.equal((await patch(manager, { price: 1800 })).status, 200);
    const stored = await row("SELECT name, price, quantity FROM products WHERE id = ?", [id]);
    assert.equal(stored.name, "Test phone");
    assert.equal(Number(stored.price), 1800);
    assert.equal(stored.quantity, 10);
  });

  await t.test("Malformed resource IDs, filters and request bodies return 400", async () => {
    const badGets = [
      ["/orders/1abc", employee],
      ["/orders?limit=abc", employee],
      ["/invoices?employeeId=1&employeeId=2", employee],
      ["/employees?offset=1", admin],
      ["/customers?limit=101", admin],
      ["/customers/1/orders?status[]=PENDING", customer],
      ["/brands?status=UNKNOWN", undefined],
      ["/products/1/quantity?quantity=1&quantity=2", undefined],
    ];
    for (const [path, token] of badGets) {
      const result = await request(path, { token });
      assert.equal(result.status, 400, path);
      assert.equal(typeof result.body.error, "string");
    }
    for (const item of [null, true, { product_id: true, quantity: 1 }, { product_id: 1, quantity: [1] }]) {
      assert.equal((await request("/orders", { method: "POST", token: employee, body: { items: [item] } })).status, 400);
    }
    assert.equal((await checkout(1, { shipping_address: { street: "Invalid" } })).status, 400);
    assert.equal((await request("/brands", { method: "POST", token: manager, body: { name: "x".repeat(256) } })).status, 400);
    assert.equal((await request("/employees", {
      method: "POST", token: admin,
      body: { full_name: "Test employee", username: "invalid_employee", role_id: 25, password, status: "UNKNOWN" },
    })).status, 400);
    assert.equal((await request("/auth/customer/login", {
      method: "POST", body: { username: "customer1", password: "x".repeat(73) },
    })).status, 400);
    const brand = await request("/brands", { method: "POST", token: manager, body: { name: "No description" } });
    assert.equal(brand.status, 201);
    assert.equal(brand.body.description, null);
  });

  await t.test("Concurrent checkout, POS and invoice creation produce unique codes at the same timestamp", async (subtest) => {
    const id = await product();
    // Customer 2 may still have the item from the race test if POS won.
    const newCart = await request("/auth/customer/register", {
      method: "POST", body: { fullName: "Code customer", username: "code_customer", password, phone: "0900000005" },
    });
    assert.equal(newCart.status, 201);
    const buyerId = newCart.body.data.id;
    const buyerToken = actor("CUSTOMER", buyerId);
    assert.equal((await request(`/customers/${buyerId}/cart`, {
      method: "POST", token: buyerToken, body: { productId: id, quantity: 1 },
    })).status, 200);

    const instant = Date.now();
    subtest.mock.method(Date, "now", () => instant);
    const results = await Promise.all([
      sale(id, { order_code: undefined }),
      sale(id, { order_code: undefined }),
      request(`/customers/${buyerId}/checkout`, { method: "POST", token: buyerToken, body: {} }),
    ]);
    assert.deepEqual(results.map(({ status }) => status), [201, 201, 200]);
    const ids = results.map(({ body }) => body.id ?? body.orderId);
    const codes = await Promise.all(ids.map(async (orderId) => (await order(orderId)).order_code));
    assert.equal(new Set(codes).size, ids.length);
    for (const code of codes) assert.match(code, /^ORD-[0-9a-f-]{36}$/);
    assert.equal((await sale(id, { order_code: codes[0] })).status, 409);
    assert.equal(await stock(id), 7);

    await Promise.all(ids.map(async (orderId) => assert.equal((await action(orderId, "approve")).status, 200)));
    await Promise.all(ids.map(async (orderId) => assert.equal((await action(orderId, "complete")).status, 200)));
    for (const orderId of ids) {
      const issued = await invoices(orderId);
      assert.equal(issued.length, 1);
      assert.equal(issued[0].invoice_code, `INV-O${orderId}`);
    }
  });

  await t.test("Revenue follows completed_at and includes the end of the requested day", async () => {
    await query(`INSERT INTO orders (order_code, status, total_amount, created_at, completed_at)
      VALUES ('REPORT-COMPLETE', 'COMPLETED', 4200, '2022-01-31 12:00:00', '2022-02-01 23:59:59'),
             ('REPORT-CONFIRMED', 'CONFIRMED', 8000, '2022-02-01 12:00:00', NULL),
             ('REPORT-NEXT', 'COMPLETED', 1000, '2022-02-01 12:00:00', '2022-02-02 00:00:00')`);
    const stats = await request("/orders/stats?startDate=2022-02-01&endDate=2022-02-01", { token: manager });
    assert.equal(stats.status, 200);
    assert.equal(Number(stats.body.total_revenue), 4200);
    assert.equal(Number(stats.body.completed_orders), 1);
    assert.equal((await request("/orders/stats?startDate=2022-02-02&endDate=2022-02-01", { token: manager })).status, 400);
  });

  await t.test("A generated order code retries after a real unique index conflict", async (subtest) => {
    const id = await product(5);
    const occupied = crypto.randomUUID();
    const replacement = crypto.randomUUID();
    assert.equal((await sale(id, { order_code: "ORD-" + occupied })).status, 201);
    const codes = [occupied, replacement];
    const generator = subtest.mock.method(crypto, "randomUUID", () => codes.shift());
    syncBuiltinESMExports();
    try {
      const created = await sale(id, { order_code: undefined });
      assert.equal(created.status, 201);
      assert.equal(created.body.order_code, "ORD-" + replacement);
      assert.equal(generator.mock.callCount(), 2);
      assert.equal(await stock(id), 3);
    } finally {
      generator.mock.restore();
      syncBuiltinESMExports();
    }
  });
});
