import { Router } from "express";
import pool from "../db.js";

const router = Router();

router.get("/", async (_req, res) => {
  const [rows] = await pool.query(
    "SELECT id, nume FROM categorii ORDER BY nume, id"
  );
  res.json(rows);
});

export default router;
