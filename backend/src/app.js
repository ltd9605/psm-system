import { pathToFileURL } from "node:url";
import express from "express";
import pool from "./config/database.js";
import cors from "cors";
import helmet from "helmet";
import { createAuthRouter } from "./auth/auth.routes.js";
import productRoutes from "./product/product.routes.js";
import customerRoutes from "./customer/customer.routes.js";
import employeeRoutes, { roleRoutes } from "./employee/employee.routes.js";
import invoiceRoutes from "./invoice/invoice.routes.js";
import orderRoutes from "./order/order.routes.js";
import brandRoutes from "./brand/brand.routes.js";
import { setupSwagger } from "./config/swagger.js";
import { apiNotFound, errorHandler, formatApiResponse } from "./middlewares/error.middleware.js";
import { parseInteger } from "./utils/AppError.js";

const HEALTH_TIMEOUT_MS = 2_000;
const SHUTDOWN_TIMEOUT_MS = 10_000;

function corsOrigins() {
  const configured = process.env.CORS_ORIGINS;
  if (configured === undefined) {
    return process.env.NODE_ENV === "production" ? [] : ["http://localhost:5500", "http://127.0.0.1:5500"];
  }
  return configured.split(",").map((origin) => origin.trim()).filter(Boolean).map((origin) => {
    try {
      const url = new URL(origin);
      if (["http:", "https:"].includes(url.protocol) && url.origin === origin) return url.origin;
    } catch {
      // Use a generic configuration error rather than logging the input.
    }
    throw new Error("CORS_ORIGINS must list HTTP(S) origins without paths");
  });
}

export function createApp() {
  const app = express();
  const pendingApiResponses = new Set();
  let databaseCheck;
  app.locals.pendingApiResponses = pendingApiResponses;

  app.use(helmet({
    contentSecurityPolicy: {
      directives: {
        "upgrade-insecure-requests": process.env.NODE_ENV === "production" ? [] : null,
      },
    },
  }));
  app.use(cors({
    origin: corsOrigins(),
    methods: ["GET", "POST", "PATCH", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization", "X-PSM-API-Version"],
    exposedHeaders: ["X-PSM-API-Version"],
    credentials: true,
  }));
  app.use("/api", formatApiResponse);
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  app.use("/api", (req, res, next) => {
    if (res.destroyed) return;

    // A client disconnect can close the socket while a controller still needs MySQL.
    let complete;
    const pending = new Promise((resolve) => { complete = resolve; });
    pendingApiResponses.add(pending);
    const end = res.end;
    res.end = function (...args) {
      try {
        return end.apply(this, args);
      } finally {
        pendingApiResponses.delete(pending);
        complete();
      }
    };
    next();
  });

  function checkDatabase() {
    // Reuse a pending probe so a busy pool cannot queue one acquisition per health request.
    if (databaseCheck) return databaseCheck;

    let expired = false;
    let timer;
    const deadline = new Promise((resolve) => {
      timer = setTimeout(() => {
        expired = true;
        resolve(false);
      }, HEALTH_TIMEOUT_MS);
    });
    const probe = (async () => {
      let connection;
      try {
        connection = await pool.getConnection();
        if (expired) return false;

        const ready = await Promise.race([connection.query("SELECT 1").then(() => true), deadline]);
        if (!ready) {
          // A connection with an unfinished query must stay out of the pool.
          connection.destroy();
          connection = undefined;
        }
        return ready;
      } catch {
        return false;
      } finally {
        connection?.release();
        clearTimeout(timer);
        databaseCheck = undefined;
      }
    })();
    databaseCheck = Promise.race([probe, deadline]);
    return databaseCheck;
  }

  app.get("/api/health", async (req, res) => {
    res.set("Cache-Control", "no-store");
    if (!(await checkDatabase())) {
      return res.status(503).json({ error: "Database unavailable" });
    }
    res.json({
      message: "Server is running",
      version: "1.0.0",
      main: "app.js",
      type: "module",
    });
  });

  app.use("/api/auth", createAuthRouter());
  app.use("/api/products", productRoutes);
  app.use("/api/customers", customerRoutes);
  app.use("/api/employees", employeeRoutes);
  app.use("/api/roles", roleRoutes);
  app.use("/api/invoices", invoiceRoutes);
  app.use("/api/orders", orderRoutes);
  app.use("/api/brands", brandRoutes);

  app.use("/api", apiNotFound);

  const swagger = process.env.SWAGGER_ENABLED;
  if (swagger !== undefined && !["true", "false"].includes(swagger)) {
    throw new Error("SWAGGER_ENABLED must be true or false");
  }
  if (swagger === "true" || (swagger === undefined && process.env.NODE_ENV !== "production")) {
    setupSwagger(app);
  }

  // Global Error Handler must be the last middleware
  app.use(errorHandler);
  return app;
}

const app = createApp();

function startServer() {
  const port = parseInteger(process.env.PORT || 3000, "PORT", 0, 65_535);
  const server = app.listen(port, () => {
    console.log(`Server running on port ${server.address().port}`);
  });
  let shuttingDown = false;

  function shutdown() {
    if (shuttingDown) return;
    shuttingDown = true;

    const timer = setTimeout(() => {
      console.error("Graceful shutdown timed out");
      process.exit(1);
    }, SHUTDOWN_TIMEOUT_MS);

    server.close(async (error) => {
      try {
        if (error) throw error;
        await Promise.all(app.locals.pendingApiResponses);
        await pool.end();
      } catch (error) {
        console.error("Graceful shutdown failed", { code: error.code });
        process.exitCode = 1;
      } finally {
        clearTimeout(timer);
        process.off("SIGINT", shutdown);
        process.off("SIGTERM", shutdown);
      }
    });
    server.closeIdleConnections?.();
  }

  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  startServer();
}

export default app;
