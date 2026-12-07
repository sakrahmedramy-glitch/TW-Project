import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext.jsx";
import styles from "./AuthForm.module.css";

export default function RegisterPage() {
  const { user, verificare, register } = useAuth();
  const [nume, setNume] = useState("");
  const [email, setEmail] = useState("");
  const [parola, setParola] = useState("");
  const [confirmare, setConfirmare] = useState("");
  const [eroare, setEroare] = useState("");
  const [trimite, setTrimite] = useState(false);

  if (verificare) return <p className="info" role="status">Se verifică sesiunea...</p>;
  if (user) return <Navigate to="/" replace />;

  function valideaza() {
    if (!nume.trim() || nume.trim().length > 100) return "Numele trebuie să aibă 1–100 de caractere.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return "Email invalid.";
    if (parola.length < 8) return "Parola trebuie să aibă minimum 8 caractere.";
    if (parola !== confirmare) return "Parolele nu coincid.";
    return "";
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const mesaj = valideaza();
    setEroare(mesaj);
    if (mesaj) return;

    setTrimite(true);
    try {
      await register(nume, email, parola);
    } catch (error) {
      setEroare(error.message);
    } finally {
      setTrimite(false);
    }
  }

  return (
    <section className={`panel ${styles.wrap}`}>
      <h2>Cont nou</h2>
      <form className={styles.form} onSubmit={handleSubmit} noValidate>
        <label>
          Nume
          <input type="text" autoComplete="name" maxLength={100}
            value={nume} onChange={(event) => setNume(event.target.value)} />
        </label>
        <label>
          Email
          <input type="email" autoComplete="email" maxLength={255}
            value={email} onChange={(event) => setEmail(event.target.value)} />
        </label>
        <label>
          Parolă
          <input type="password" autoComplete="new-password"
            value={parola} onChange={(event) => setParola(event.target.value)} />
        </label>
        <label>
          Confirmă parola
          <input type="password" autoComplete="new-password"
            value={confirmare} onChange={(event) => setConfirmare(event.target.value)} />
        </label>
        {eroare && <p className="error" role="alert">{eroare}</p>}
        <button type="submit" className="btn" disabled={trimite}>
          {trimite ? "Se creează..." : "Creează cont"}
        </button>
      </form>
      <p className={styles.alt}>Ai deja cont? <Link to="/login">Autentifică-te</Link></p>
    </section>
  );
}
