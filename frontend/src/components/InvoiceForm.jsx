import { useState } from "react";
import { URGENTE } from "../constants.js";
import styles from "./InvoiceForm.module.css";

const TITLU_MAX = 100;
const GOL = { titlu: "", urgenta: "medie", categorie_id: null, platita: false };

// Același formular pentru adăugare și editare.
// - adăugare: fără `initial`; după succes câmpurile se golesc.
// - editare: `initial` precompletează câmpurile și apare bifa „Plătită”.
export default function InvoiceForm({
  categorii = [],
  initial = null,
  onSubmit,
  onCancel,
  submitLabel = "Adaugă factura"
}) {
  const editare = initial !== null;
  const start = editare ? initial : GOL;

  const [titlu, setTitlu] = useState(start.titlu);
  const [urgenta, setUrgenta] = useState(start.urgenta);
  // Selectul lucrează cu text; "" înseamnă „Fără categorie”.
  const [categorie, setCategorie] = useState(
    start.categorie_id === null ? "" : String(start.categorie_id)
  );
  const [platita, setPlatita] = useState(start.platita);
  const [eroare, setEroare] = useState("");
  const [trimite, setTrimite] = useState(false);

  function valideaza() {
    const t = titlu.trim();
    if (t === "") return "Titlul facturii este obligatoriu.";
    if (t.length > TITLU_MAX) {
      return `Titlul are maximum ${TITLU_MAX} de caractere.`;
    }
    if (!URGENTE.some((u) => u.value === urgenta)) {
      return "Alege o urgență validă.";
    }
    return "";
  }

  async function handleSubmit(e) {
    e.preventDefault();

    const mesaj = valideaza();
    if (mesaj) {
      setEroare(mesaj);
      return;
    }

    setEroare("");
    setTrimite(true);
    try {
      await onSubmit({
        titlu: titlu.trim(),
        urgenta,
        categorie_id: categorie === "" ? null : Number(categorie),
        platita
      });
      if (!editare) {
        setTitlu("");
        setUrgenta(GOL.urgenta);
        setCategorie("");
      }
    } catch (err) {
      setEroare(`Nu am putut salva factura: ${err.message}`);
    } finally {
      setTrimite(false);
    }
  }

  return (
    <form
      className={styles.form}
      onSubmit={handleSubmit}
      noValidate
      data-testid="form"
    >
      <label>
        Titlu
        <input
          type="text"
          value={titlu}
          onChange={(e) => setTitlu(e.target.value)}
          placeholder="Ex: Factură gaze"
          maxLength={TITLU_MAX}
          aria-invalid={Boolean(eroare)}
          data-testid="form-title"
        />
      </label>
      <label>
        Urgență
        <select
          value={urgenta}
          onChange={(e) => setUrgenta(e.target.value)}
          data-testid="form-urgenta"
        >
          {URGENTE.map((u) => (
            <option key={u.value} value={u.value}>
              {u.label}
            </option>
          ))}
        </select>
      </label>
      <label>
        Categorie
        <select
          value={categorie}
          onChange={(e) => setCategorie(e.target.value)}
          data-testid="form-categorie_id"
        >
          <option value="">Fără categorie</option>
          {categorii.map((c) => (
            <option key={c.id} value={String(c.id)}>
              {c.nume}
            </option>
          ))}
        </select>
      </label>
      {editare && (
        <label className={styles.checkbox}>
          <input
            type="checkbox"
            checked={platita}
            onChange={(e) => setPlatita(e.target.checked)}
            data-testid="form-platita"
          />
          Plătită
        </label>
      )}
      {eroare && (
        <p className="error" role="alert" data-testid="form-error">
          {eroare}
        </p>
      )}
      <div className={styles.actions}>
        <button
          type="submit"
          className={`btn ${styles.submit}`}
          disabled={trimite}
          data-testid="form-submit"
        >
          {trimite ? "Se salvează..." : submitLabel}
        </button>
        {onCancel && (
          <button
            type="button"
            className={`btn-secondary ${styles.cancel}`}
            onClick={onCancel}
            disabled={trimite}
            data-testid="form-cancel"
          >
            Renunță
          </button>
        )}
      </div>
    </form>
  );
}
