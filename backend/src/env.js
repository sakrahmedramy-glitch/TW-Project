import dotenv from "dotenv";
import { fileURLToPath } from "node:url";

// Se importă primul, ca variabilele din backend/.env să existe înainte de pool.
// Variabilele deja setate în mediu au prioritate față de fișier.
dotenv.config({
  path: fileURLToPath(new URL("../.env", import.meta.url)),
  quiet: true,
});
