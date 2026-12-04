import "./env.js";
import mysql from "mysql2/promise";

const NECESARE = ["DB_NAME", "DB_USER", "DB_PASSWORD"];
const lipsa = NECESARE.filter((name) => !process.env[name]);
if (lipsa.length > 0) {
  console.error(
    `Lipsesc variabilele ${lipsa.join(", ")}. Copiază backend/.env.example în backend/.env.`
  );
  process.exit(1);
}

export const dbConfig = {
  host: process.env.DB_HOST || "127.0.0.1",
  port: Number(process.env.DB_PORT || 3306),
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
};

const pool = mysql.createPool({
  ...dbConfig,
  charset: "utf8mb4_unicode_ci",
  // Containerul lucrează în UTC; created_at ajunge în JSON ca ISO corect.
  timezone: "Z",
  connectionLimit: 10,
  waitForConnections: true,
});

export default pool;
