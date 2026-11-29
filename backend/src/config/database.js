import mysql from "mysql2/promise";
import dotenv from "dotenv";

dotenv.config({ quiet: true });

const missing = ["DB_HOST", "DB_PORT", "DB_USER", "DB_NAME", "JWT_SECRET"]
  .filter((key) => !process.env[key]?.trim());
if (process.env.DB_PASSWORD === undefined) missing.push("DB_PASSWORD");
if (missing.length) throw new Error(`Missing required configuration: ${missing.join(", ")}`);
if (!Number.isInteger(Number(process.env.DB_PORT)) || Number(process.env.DB_PORT) < 1 || Number(process.env.DB_PORT) > 65535) {
  throw new Error("DB_PORT must be an integer between 1 and 65535");
}

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  timezone: "+07:00",

  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

pool.on("connection", (connection) => {
  connection.query("SET SESSION time_zone = '+07:00'", (error) => {
    if (error) {
      console.error("Failed to initialize database timezone:", error.code);
      connection.destroy();
    }
  });
});

export default pool;
