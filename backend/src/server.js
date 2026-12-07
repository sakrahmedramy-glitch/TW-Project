import "./env.js";
import { randomBytes } from "node:crypto";
import app from "./app.js";
import pool, { dbConfig } from "./db.js";

const port = Number(process.env.PORT || 3001);
if (!process.env.JWT_SECRET || process.env.JWT_SECRET.trim().length < 32) {
  console.error("JWT_SECRET lipsește sau e prea scurt (minimum 32 de caractere).");
  process.exit(1);
}

// O clonă de test poate porni din .env.example fără a semna cu un secret public.
if (process.env.JWT_SECRET === "schimba-ma-cu-un-secret-lung-si-aleator-minim-32-caractere") {
  process.env.JWT_SECRET = randomBytes(48).toString("hex");
  console.warn("JWT_SECRET din exemplu a fost înlocuit cu un secret temporar.");
}

const durata = process.env.JWT_EXPIRES_IN || "2h";
if (!/^[1-9]\d*[smhd]$/.test(durata) ||
    !Number.isSafeInteger(Number(durata.slice(0, -1)) * 86_400_000)) {
  console.error("JWT_EXPIRES_IN trebuie să fie o durată pozitivă, de exemplu 2h.");
  process.exit(1);
}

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
