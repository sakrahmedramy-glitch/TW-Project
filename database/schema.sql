-- Smart Invoice Payer: schema și date inițiale (Etapa 10).
-- Rulează automat la prima pornire a containerului, în baza din DB_NAME
-- (MARIADB_DATABASE). Nu conține USE, ca numele bazei să rămână configurabil.

SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci;

-- parola_hash există de acum; autentificarea care o folosește vine în Etapa 11.
CREATE TABLE users (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  nume VARCHAR(100) NOT NULL,
  email VARCHAR(255) NOT NULL,
  parola_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_users_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE categorii (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  nume VARCHAR(50) NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_categorii_nume (nume)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Valorile ENUM coincid cu URGENTE din backend/src/validation.js
-- și din frontend/src/constants.js.
CREATE TABLE facturi (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id INT UNSIGNED NOT NULL,
  categorie_id INT UNSIGNED NULL,
  titlu VARCHAR(100) NOT NULL,
  urgenta ENUM('scazuta', 'medie', 'mare') NOT NULL DEFAULT 'medie',
  platita BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_facturi_user_lista (user_id, platita, created_at),
  CONSTRAINT fk_facturi_user FOREIGN KEY (user_id)
    REFERENCES users (id) ON DELETE CASCADE,
  CONSTRAINT fk_facturi_categorie FOREIGN KEY (categorie_id)
    REFERENCES categorii (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Utilizatorul demo. Până la autentificarea din Etapa 11, API-ul lucrează doar cu id=1,
-- iar parola_hash are o valoare provizorie, care nu este folosită încă.
INSERT INTO users (id, nume, email, parola_hash) VALUES
  (1, 'Utilizator demo', 'demo@example.com', 'not-set-until-s11');

INSERT INTO categorii (id, nume) VALUES
  (1, 'Utilități'),
  (2, 'Chirie'),
  (3, 'Abonamente');

-- Aceleași facturi ca în Etapa 9; ultima nu are categorie.
INSERT INTO facturi (id, user_id, categorie_id, titlu, urgenta, platita, created_at) VALUES
  (1, 1, 1, 'Factură electricitate', 'mare', FALSE, NOW() - INTERVAL 6 DAY),
  (2, 1, 3, 'Abonament internet', 'medie', TRUE, NOW() - INTERVAL 5 DAY),
  (3, 1, 1, 'Factură apă', 'scazuta', FALSE, NOW() - INTERVAL 4 DAY),
  (4, 1, 2, 'Chirie', 'mare', FALSE, NOW() - INTERVAL 3 DAY),
  (5, 1, 3, 'Abonament telefon', 'scazuta', TRUE, NOW() - INTERVAL 2 DAY),
  (6, 1, NULL, 'Taxă administrare bloc', 'medie', FALSE, NOW() - INTERVAL 1 DAY);
