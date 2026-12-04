import "./env.js";
import app from "./app.js";
import pool, { dbConfig } from "./db.js";

const port = Number(process.env.PORT || 3001);
const tinta = `${dbConfig.host}:${dbConfig.port}/${dbConfig.database}`;

// Serverul acceptă cereri doar după ce MariaDB răspunde.
try {
  await pool.query("SELECT 1");
  console.log(`Conectat la MariaDB (${tinta})`);
} catch (error) {
  console.error(
    `Nu mă pot conecta la MariaDB (${tinta}): ${error.code || error.message}.\n` +
      "Pornește baza cu „docker compose up -d” din rădăcina proiectului " +
      "și verifică valorile DB_* din backend/.env."
  );
  await pool.end().catch(() => {});
  process.exit(1);
}

const server = app.listen(port);

server.on("listening", () => {
  console.log(`API pornit pe http://localhost:${server.address().port}`);
});

server.on("error", (error) => {
  console.error(`API-ul nu a pornit: ${error.message}`);
  pool.end().catch(() => {});
  process.exitCode = 1;
});

function opreste() {
  server.close(() => {
    pool.end().finally(() => process.exit(0));
  });
}

process.on("SIGINT", opreste);
process.on("SIGTERM", opreste);
