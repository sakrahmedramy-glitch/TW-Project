import { useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../auth/AuthContext.jsx";
import styles from "./AuthForm.module.css";

export default function LoginPage() {
  const { user, verificare, login } = useAuth();
  const { state } = useLocation();
  const [email, setEmail] = useState("");
  const [parola, setParola] = useState("");
  const [eroare, setEroare] = useState("");
  const [trimite, setTrimite] = useState(false);

  if (verificare) return <p className="info" role="status">Se verifică sesiunea...</p>;
  if (user) return <Navigate to={state?.from || "/"} replace />;

  async function handleSubmit(event) {
    event.preventDefault();
    if (!email.trim() || !parola) {
      setEroare("Completează emailul și parola.");
      return;
    }

    setEroare("");
    setTrimite(true);
    try {
      await login(email, parola);
    } catch (error) {
      setEroare(error.message);
    } finally {
      setTrimite(false);
    }
  }

  return (
    <section className={`panel ${styles.wrap}`}>
      <h2>Autentificare</h2>
      <form className={styles.form} onSubmit={handleSubmit} noValidate>
        <label>
          Email
          <input type="email" autoComplete="email" data-testid="login-email"
            value={email} onChange={(event) => setEmail(event.target.value)} />
        </label>
        <label>
          Parolă
          <input type="password" autoComplete="current-password" data-testid="login-password"
            value={parola} onChange={(event) => setParola(event.target.value)} />
        </label>
        {eroare && <p className="error" role="alert">{eroare}</p>}
        <button type="submit" className="btn" disabled={trimite} data-testid="login-submit">
          {trimite ? "Se verifică..." : "Intră în cont"}
        </button>
      </form>
      <p className={styles.alt}>Nu ai cont? <Link to="/register">Creează un cont</Link></p>
    </section>
  );
}
