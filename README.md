# Phone Sales Management System

A web application for selling phones online and at the counter. The frontend is built with HTML, CSS and vanilla JavaScript. The Express backend is organized into controllers, services and MySQL repositories.

## Features

| Role | Workflows |
| --- | --- |
| Customer | Browse and filter products, register, manage a cart and profile, place orders, view order history and cancel pending orders. |
| Employee | Sell to walk-in customers at the POS, view orders, approve orders, complete sales and cancel eligible orders. Completing an order issues an invoice. |
| Manager | Use the employee workflows, manage brands and products, and view invoices and revenue by date. |
| Administrator | Use the manager workflows, manage employee accounts and view the customer list. |

The support page displays FAQ content. Its contact form does not submit tickets to the backend.

## Local setup

The application was tested with Node.js 26 and MySQL 8.4. Install the backend dependencies using the committed lockfile:

```bash
cd backend
npm ci
```

From the repository root, create a fresh database and import the schema. Replace the MySQL user in these commands if needed:

```bash
mysql -h 127.0.0.1 -u root -p -e 'CREATE DATABASE psm_demo CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;' &&
mysql -h 127.0.0.1 -u root -p psm_demo < database/db.sql
```

Use `database/db.sql` for installation. For an existing database, check [schema requirements](API_DOCUMENTATION.md#database-schema).

Create `backend/.env` locally with your own database credentials and a random JWT secret:

```dotenv
PORT=3000
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=replace_with_mysql_user
DB_PASSWORD=replace_with_mysql_password
DB_NAME=psm_demo
JWT_SECRET=replace_with_a_random_secret
```

Generate a local secret with `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`. The backend checks for the required settings on startup.

### Create the first administrator

For a database with an empty role and employee list, run this once from
`backend/` before opening the frontend. Type a local password when prompted.

```bash
printf 'Demo admin password (8–72 bytes): '
IFS= read -rs DEMO_ADMIN_PASSWORD
printf '\n'
DEMO_ADMIN_PASSWORD="$DEMO_ADMIN_PASSWORD" node --input-type=module <<'NODE'
import bcrypt from "bcrypt";
import pool from "./src/config/database.js";

const password = process.env.DEMO_ADMIN_PASSWORD;
let connection;
try {
  if (!password || password.length < 8 || Buffer.byteLength(password, "utf8") > 72) {
    throw new Error("Choose at least 8 characters and at most 72 UTF-8 bytes.");
  }
  connection = await pool.getConnection();
  const [[state]] = await connection.query(
    "SELECT (SELECT COUNT(*) FROM roles) AS roles, (SELECT COUNT(*) FROM employees) AS employees",
  );
  if (Number(state.roles) || Number(state.employees)) {
    throw new Error("This setup command requires an empty role and employee list.");
  }
  await connection.beginTransaction();
  await connection.query("INSERT INTO roles (name) VALUES ('ADMIN'), ('MANAGER'), ('EMPLOYEE')");
  await connection.execute(
    "INSERT INTO employees (full_name, username, password, status, role_id) SELECT ?, ?, ?, 'ACTIVE', id FROM roles WHERE name = 'ADMIN'",
    ["Demo administrator", "demo_admin", await bcrypt.hash(password, 10)],
  );
  await connection.commit();
  console.log("Administrator created. Username: demo_admin");
} catch (error) {
  if (connection) await connection.rollback();
  throw error;
} finally {
  connection?.release();
  await pool.end();
}
NODE
unset DEMO_ADMIN_PASSWORD
```

### Run the application

In one terminal, start Express from `backend/`:

```bash
npm start
```

In a second terminal, serve the frontend from the repository root:

```bash
python3 -m http.server 5500 --directory frontend
```

Open [the storefront](http://localhost:5500). Sign in as `demo_admin`, create a brand
and an active product with stock, then register a customer to try online checkout.

The [health endpoint](http://localhost:3000/api/health) returns `200` when the app can query MySQL and `503` when MySQL is unavailable. [Swagger UI](http://localhost:3000/api-docs/) is enabled outside production by default. Set `SWAGGER_ENABLED` to `true` or `false` to override it. `CORS_ORIGINS` accepts comma-separated origins. The development defaults are `http://localhost:5500` and `http://127.0.0.1:5500`. The frontend API base is `http://localhost:3000/api` in [frontend/js/api.js](frontend/js/api.js).

## Verification

Run `npm test` from `backend/`. For the MySQL integration suite, use a disposable local instance and a test user that can create test schemas:

```bash
PSM_TEST_REQUIRE_MYSQL=1 \
PSM_TEST_MYSQL_SOCKET=/path/to/test-mysql.sock \
PSM_TEST_MYSQL_USER=test_user \
npm test
```

For loopback TCP, use `PSM_TEST_MYSQL_PORT` instead of the socket. Set `PSM_TEST_MYSQL_PASSWORD` if the test account requires it. With no test database configuration, `npm test` runs the application lifecycle tests and skips the MySQL integration suite.

See [API_DOCUMENTATION.md](API_DOCUMENTATION.md) for routes, access rules and request/response formats.
