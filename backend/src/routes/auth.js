import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import pool from "../db.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PAROLA_MIN = 8;
const BCRYPT_COST = 10;
const DATE_INVALIDE = { error: "Email sau parolă greșită" };
// Pentru emailurile necunoscute se face tot o comparație cu bcrypt de cost 10.
const HASH_FALLBACK = "$2b$10$HFA5AEE1YiIQ3gqqta6b9.yxY9arLAxWj9EVfMuje3PeDMuipcoEC";

function normalizeazaEmail(value) {
  return typeof value === "string" ? value.trim().toLowerCase() : "";
}

function sesiune(user) {
  const { id, nume, email } = user;
  const token = jwt.sign({ sub: id, email }, process.env.JWT_SECRET, {
    algorithm: "HS256",
    expiresIn: process.env.JWT_EXPIRES_IN || "2h",
  });
  return { token, user: { id, nume, email } };
}

router.post("/register", async (req, res) => {
  const nume = typeof req.body?.nume === "string" ? req.body.nume.trim() : "";
  const email = normalizeazaEmail(req.body?.email);
  const parola = req.body?.parola;

  if (!nume || nume.length > 100) {
    return res.status(400).json({ error: "Numele trebuie să aibă 1–100 de caractere" });
  }
  if (email.length > 255 || !EMAIL_RE.test(email)) {
    return res.status(400).json({ error: "Email invalid" });
  }
  if (typeof parola !== "string" || parola.length < PAROLA_MIN) {
    return res.status(400).json({
      error: `Parola trebuie să aibă minimum ${PAROLA_MIN} caractere`,
    });
  }
  if (Buffer.byteLength(parola, "utf8") > 72) {
    return res.status(400).json({ error: "Parola depășește limita de 72 de octeți" });
  }

  const hash = await bcrypt.hash(parola, BCRYPT_COST);
  try {
    const [result] = await pool.query(
      "INSERT INTO users (nume, email, parola_hash) VALUES (?, ?, ?)",
      [nume, email, hash]
    );
    res.status(201).json(sesiune({ id: result.insertId, nume, email }));
  } catch (err) {
    if (err.code === "ER_DUP_ENTRY") {
      return res.status(409).json({ error: "Există deja un cont cu acest email" });
    }
    throw err;
  }
});

router.post("/login", async (req, res) => {
  const email = normalizeazaEmail(req.body?.email);
  const parola = req.body?.parola;
  if (!email || email.length > 255 || typeof parola !== "string" ||
      Buffer.byteLength(parola, "utf8") > 72) {
    return res.status(401).json(DATE_INVALIDE);
  }

  const [rows] = await pool.query(
    "SELECT id, nume, email, parola_hash FROM users WHERE email = ?",
    [email]
  );
  const user = rows[0];
  const hash = user?.parola_hash;
  // Volumul din Etapa 10 poate conține încă valoarea provizorie a contului demo.
  const hashBcrypt = typeof hash === "string" && /^\$2[aby]\$\d{2}\$[./A-Za-z0-9]{53}$/.test(hash);
  const corecta = await bcrypt.compare(parola, hashBcrypt ? hash : HASH_FALLBACK);
  if (!hashBcrypt || !corecta) {
    return res.status(401).json(DATE_INVALIDE);
  }
  res.json(sesiune(user));
});

router.get("/me", requireAuth, async (req, res) => {
  const [rows] = await pool.query(
    "SELECT id, nume, email FROM users WHERE id = ?",
    [req.user.id]
  );
  if (!rows[0]) {
    return res.status(401).json({ error: "Utilizatorul nu mai există" });
  }
  res.json(rows[0]);
});

export default router;
