import { startTransition, useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext.jsx";
import styles from "./Layout.module.css";

function temaInitiala() {
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

// NavLink transmite isActive, adevărat pentru pagina curentă.
function navClass({ isActive }) {
  return isActive ? `${styles.link} ${styles.active}` : styles.link;
}

export default function Layout() {
  const [tema, setTema] = useState(temaInitiala);
  const { user, verificare, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    // Logout și navigarea se aplică împreună, ca ruta privată să nu păstreze adresa veche.
    startTransition(() => {
      logout();
      navigate("/login", { replace: true });
    });
  }

  function handleTema() {
    const noua = tema === "dark" ? "light" : "dark";
    setTema(noua);
    document.documentElement.dataset.theme = noua;
  }

  return (
    <>
      <header className={styles.header}>
        <button
          className={styles.themeToggle}
          onClick={handleTema}
          aria-pressed={tema === "dark"}
        >
          {tema === "dark" ? "Mod luminos" : "Mod întunecat"}
        </button>
        <div className={styles.inner}>
          <p className={styles.eyebrow}>Gestiunea facturilor</p>
          <h1 className={styles.logo}>Smart Invoice Payer</h1>
          <p className={styles.description}>
            Urmărește facturile și vezi rapid ce plăți sunt încă de făcut.
          </p>
          <nav className={styles.nav} data-testid="nav">
            {user && <NavLink to="/" end className={navClass}>Facturi</NavLink>}
            <NavLink to="/despre" className={navClass}>
              Despre
            </NavLink>
            {user ? (
              <>
                <span className={styles.user}>{user.nume}</span>
                <button type="button" className={`${styles.link} ${styles.logout}`}
                  onClick={handleLogout} data-testid="logout">
                  Ieșire
                </button>
              </>
            ) : !verificare && (
              <>
                <NavLink to="/login" className={navClass}>Autentificare</NavLink>
                <NavLink to="/register" className={navClass}>Cont nou</NavLink>
              </>
            )}
          </nav>
        </div>
      </header>

      <main className={styles.main}>
        <Outlet />
      </main>

      <footer className={styles.footer}>Proiect Tehnologii Web</footer>
    </>
  );
}
