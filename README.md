# Phone Sales Management System

A web application for selling phones online and at the counter. The frontend is built with HTML, CSS and vanilla JavaScript. The Express backend is organized into controllers, services and MySQL repositories.

## Features

| Role | Workflows |
| --- | --- |
| Customer | Browse and filter products, register, manage a cart and profile, place orders, view order history and cancel pending orders. |
| Employee | Sell to walk-in customers at the POS, view orders, approve orders, complete sales and cancel eligible orders. Completing an order issues an invoice. |
| Manager | Use the employee workflows, manage brands and products, and view invoices and revenue by date. |
| Administrator | Use the manager workflows, manage employee accounts and view the customer list. |

The support page provides FAQs and a hotline. Ticket submission is disabled in
the current frontend. Checkout uses catalog prices.

## Local setup

The application was tested with Node.js 26 and MySQL 8.4. The frontend runs
with Live Server in VS Code.

### 1. Prepare MySQL

Start MySQL. If you already have a compatible `psm_system` database, continue
to backend configuration. For a fresh setup, run the following from the
repository root. Replace the MySQL user if needed.

```bash
mysql -h 127.0.0.1 -u root -p -e 'CREATE DATABASE psm_system CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;' &&
mysql -h 127.0.0.1 -u root -p psm_system < database/db.sql
```

#### Optional sample data

After importing the schema into an empty database, load the sample data if you
want demo accounts and sales records. It includes administrator accounts.
[mock_data.sql](database/mock_data.sql)

```bash
mysql -h 127.0.0.1 -u root -p psm_system < database/mock_data.sql
```

### 2. Configure the backend

From the repository root, install the backend dependencies using the committed
lockfile.

```bash
cd backend
npm ci
```

Create `backend/.env` locally using the following settings with your own database
credentials and a random JWT secret.

```dotenv
PORT=3000
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=replace_with_mysql_user
DB_PASSWORD=replace_with_mysql_password
DB_NAME=psm_system
JWT_SECRET=replace_with_a_random_secret
```

Generate a local secret with `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`. The backend checks for the required settings on startup.

### 3. Start the backend with `npm run dev`

Run the command from `backend/` and keep the terminal open.

```bash
npm run dev
```

Nodemon restarts Express when backend source files change. The
[health endpoint](http://localhost:3000/api/health) returns `200` when the app
can query MySQL and `503` when MySQL is unavailable. [Swagger UI](http://localhost:3000/api-docs/)
is enabled outside production by default. Set `SWAGGER_ENABLED` to `true`
or `false` to override it.

### 4. Open the frontend with Live Server

1. In VS Code, install the Live Server extension by Ritwick Dey. [Visual Studio Marketplace](https://marketplace.visualstudio.com/items?itemName=ritwickdey.LiveServer)
2. Open the `frontend/` folder as a workspace. In Explorer, right-click
   `index.html` and select **Open with Live Server**.
3. The storefront opens at `http://127.0.0.1:5500/index.html` with the default
   settings.

The frontend calls `http://localhost:3000/api`. If you change the backend port,
update the API URL in [frontend/js/api.js](frontend/js/api.js). The backend allows
`http://localhost:5500` and `http://127.0.0.1:5500` by default in development.
If Live Server uses a different port, set `CORS_ORIGINS` in `backend/.env`
to include the frontend origin, such as `http://127.0.0.1:5501`, and restart
the backend. Use comma-separated origins without URL paths.

See [API_DOCUMENTATION.md](API_DOCUMENTATION.md) for routes, access rules and request/response formats.
