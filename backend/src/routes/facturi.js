import { Router } from "express";
import pool from "../db.js";
import { parseId, valideazaFactura } from "../validation.js";

const router = Router();

// Singurele coloane pe care PATCH le poate pune în clauza SET.
const CAMPURI_EDITABILE = ["titlu", "urgenta", "platita", "categorie_id"];

// LEFT JOIN păstrează facturile fără categorie (categorie_nume: null).
const SELECT_FACTURI = `
  SELECT f.id, f.titlu, f.urgenta, f.platita, f.categorie_id,
         c.nume AS categorie_nume, f.created_at
  FROM facturi f
  LEFT JOIN categorii c ON c.id = f.categorie_id
  WHERE f.user_id = ?`;

// MariaDB întoarce BOOLEAN ca 0/1; în JSON trimitem true/false.
function toFactura(row) {
  return { ...row, platita: Boolean(row.platita) };
}

// Proprietarul fiecărei facturi se ia exclusiv din tokenul verificat.
async function gasesteFactura(id, userId) {
  const [rows] = await pool.query(`${SELECT_FACTURI} AND f.id = ?`, [
    userId,
    id,
  ]);
  return rows.length > 0 ? toFactura(rows[0]) : null;
}

async function categorieExista(id) {
  if (id === null || id === undefined) return true;
  const [rows] = await pool.query("SELECT 1 FROM categorii WHERE id = ?", [id]);
  return rows.length > 0;
}

function esteCategorieInexistenta(err) {
  return err.code === "ER_NO_REFERENCED_ROW_2" || err.code === "ER_NO_REFERENCED_ROW";
}

const CATEGORIE_INEXISTENTA = { error: "Categoria nu există" };

router.param("id", (req, res, next, value) => {
  const id = parseId(value);
  if (id === null) {
    return res.status(400).json({ error: "Id invalid" });
  }
  req.facturaId = id;
  next();
});

router.get("/", async (req, res) => {
  const [rows] = await pool.query(
    `${SELECT_FACTURI} ORDER BY f.platita ASC, f.created_at DESC, f.id DESC`,
    [req.user.id]
  );
  res.json(rows.map(toFactura));
});

router.get("/:id", async (req, res) => {
  const factura = await gasesteFactura(req.facturaId, req.user.id);
  if (!factura) {
    return res.status(404).json({ error: "Factura nu există" });
  }
  res.json(factura);
});

router.post("/", async (req, res) => {
  const { erori, date } = valideazaFactura(req.body ?? {});
  if (erori.length > 0) {
    return res.status(400).json({ error: erori.join("; ") });
  }
  if (!(await categorieExista(date.categorie_id))) {
    return res.status(400).json(CATEGORIE_INEXISTENTA);
  }

  try {
    const [result] = await pool.query(
      `INSERT INTO facturi (user_id, categorie_id, titlu, urgenta, platita)
       VALUES (?, ?, ?, ?, ?)`,
      [req.user.id, date.categorie_id, date.titlu, date.urgenta, date.platita]
    );
    res.status(201).json(await gasesteFactura(result.insertId, req.user.id));
  } catch (err) {
    if (esteCategorieInexistenta(err)) {
      return res.status(400).json(CATEGORIE_INEXISTENTA);
    }
    throw err;
  }
});

router.patch("/:id", async (req, res) => {
  if (!(await gasesteFactura(req.facturaId, req.user.id))) {
    return res.status(404).json({ error: "Factura nu există" });
  }

  const { erori, date } = valideazaFactura(req.body, { partial: true });
  if (erori.length > 0) {
    return res.status(400).json({ error: erori.join("; ") });
  }

  const coloane = CAMPURI_EDITABILE.filter((camp) => camp in date);
  if (coloane.length === 0) {
    return res.status(400).json({
      error: `Trimite cel puțin un câmp: ${CAMPURI_EDITABILE.join(", ")}`,
    });
  }

  if (!(await categorieExista(date.categorie_id))) {
    return res.status(400).json(CATEGORIE_INEXISTENTA);
  }

  // Numele coloanelor vin doar din CAMPURI_EDITABILE; valorile merg ca parametri ?.
  const set = coloane.map((camp) => `${camp} = ?`).join(", ");
  const valori = coloane.map((camp) => date[camp]);

  try {
    await pool.query(
      `UPDATE facturi SET ${set} WHERE id = ? AND user_id = ?`,
      [...valori, req.facturaId, req.user.id]
    );
  } catch (err) {
    if (esteCategorieInexistenta(err)) {
      return res.status(400).json(CATEGORIE_INEXISTENTA);
    }
    throw err;
  }

  const actualizata = await gasesteFactura(req.facturaId, req.user.id);
  if (!actualizata) {
    return res.status(404).json({ error: "Factura nu există" });
  }
  res.json(actualizata);
});

router.delete("/:id", async (req, res) => {
  const [result] = await pool.query(
    "DELETE FROM facturi WHERE id = ? AND user_id = ?",
    [req.facturaId, req.user.id]
  );
  if (result.affectedRows === 0) {
    return res.status(404).json({ error: "Factura nu există" });
  }
  res.status(204).end();
});

export default router;
