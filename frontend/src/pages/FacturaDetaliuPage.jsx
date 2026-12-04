import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  deleteFactura,
  fetchCategorii,
  fetchFactura,
  updateFactura
} from "../api.js";
import InvoiceForm from "../components/InvoiceForm.jsx";
import {
  ETICHETE_URGENTA,
  FARA_CATEGORIE,
  formateazaData
} from "../constants.js";
import styles from "./FacturaDetaliuPage.module.css";

export default function FacturaDetaliuPage() {
  const { id } = useParams(); // text din adresă, de exemplu "3"
  const navigate = useNavigate();
  const [factura, setFactura] = useState(null);
  const [categorii, setCategorii] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editare, setEditare] = useState(false);
  const [actionError, setActionError] = useState(null);
  const [stergere, setStergere] = useState(false);

  // Se reîncarcă dacă se schimbă id-ul din adresă.
  useEffect(() => {
    let ignore = false;

    Promise.all([fetchFactura(id), fetchCategorii()])
      .then(([dateFactura, dateCategorii]) => {
        if (!ignore) {
          setFactura(dateFactura);
          setCategorii(dateCategorii);
          setError(null); // o eroare de la un id anterior nu mai este valabilă
          setEditare(false);
        }
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [id]);

  // PATCH; pe ecran ajunge răspunsul serverului. Eroarea o afișează formularul.
  async function handleSave(changes) {
    const actualizata = await updateFactura(factura.id, changes);
    setFactura(actualizata);
    setEditare(false);
    setActionError(null);
  }

  async function handleDelete() {
    if (!window.confirm(`Ștergi factura „${factura.titlu}”?`)) return;

    setStergere(true);
    try {
      await deleteFactura(factura.id);
      navigate("/");
    } catch (err) {
      setActionError(`Nu am putut șterge factura: ${err.message}`);
      setStergere(false);
    }
  }

  if (loading) {
    return (
      <section className="panel">
        <p className="info" role="status" data-testid="loading">
          Se încarcă...
        </p>
      </section>
    );
  }

  if (error) {
    return (
      <section className="panel">
        <p
          className={`error ${styles.message}`}
          role="alert"
          data-testid="error"
        >
          Factura nu a putut fi încărcată: {error}
        </p>
        <Link to="/">Înapoi la facturi</Link>
      </section>
    );
  }

  return (
    <section className={`panel ${styles.detail}`} data-testid="detail">
      <Link to="/" className={styles.back}>
        ← Înapoi la facturi
      </Link>
      <h2
        className={
          factura.platita ? `${styles.title} ${styles.done}` : styles.title
        }
        data-testid="detail-title"
      >
        {factura.titlu}
      </h2>

      {actionError && (
        <p className={`error ${styles.message}`} role="alert" data-testid="error">
          {actionError}
        </p>
      )}

      {editare ? (
        <InvoiceForm
          key={factura.id}
          categorii={categorii}
          initial={factura}
          onSubmit={handleSave}
          onCancel={() => setEditare(false)}
          submitLabel="Salvează"
        />
      ) : (
        <>
          <dl className={styles.fields}>
            <dt>Urgență</dt>
            <dd>
              <span className={`badge badge-${factura.urgenta}`}>
                {ETICHETE_URGENTA[factura.urgenta]}
              </span>
            </dd>
            <dt>Categorie</dt>
            <dd data-testid="detail-categorie">
              {factura.categorie_nume ?? FARA_CATEGORIE}
            </dd>
            <dt>Status</dt>
            <dd>
              <span
                className={`status ${
                  factura.platita ? "status-paid" : "status-unpaid"
                }`}
              >
                {factura.platita ? "Plătită" : "Neplătită"}
              </span>
            </dd>
            <dt>Creată la</dt>
            <dd data-testid="detail-created">
              <time dateTime={factura.created_at}>
                {formateazaData(factura.created_at)}
              </time>
            </dd>
            <dt>ID</dt>
            <dd>{factura.id}</dd>
          </dl>
          <div className={styles.actions}>
            <button
              type="button"
              className="btn"
              onClick={() => {
                setActionError(null);
                setEditare(true);
              }}
              data-testid="detail-edit"
            >
              Editează
            </button>
            <button
              type="button"
              className="btn-danger"
              onClick={handleDelete}
              disabled={stergere}
              data-testid="detail-delete"
            >
              {stergere ? "Se șterge..." : "Șterge"}
            </button>
          </div>
        </>
      )}
    </section>
  );
}
