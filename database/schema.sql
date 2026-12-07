-- Smart Invoice Payer: schema și date inițiale (Etapa 11).
-- Rulează automat la prima pornire a containerului, în baza din DB_NAME
-- (MARIADB_DATABASE). Nu conține USE, ca numele bazei să rămână configurabil.

SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci;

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

-- Conturile demo au parola parola123, cu hash-uri bcrypt independente.
INSERT INTO users (id, nume, email, parola_hash) VALUES
  (1, 'Ana Demo', 'demo@example.com', '$2b$10$VQI2.rxQXDNF18AWZVBUR.qwxpbpVFYAHZ3cuPY0PbqAy2ExO.7Vq'),
  (2, 'Bogdan Demo', 'bogdan@example.com', '$2b$10$NOv1fY2xwoGbhua/wDHyGeF47jtyNMX9mk9vIG9QfAupX8jZlpcBW');

INSERT INTO categorii (id, nume) VALUES
  (1, 'Utilități'),
  (2, 'Chirie'),
  (3, 'Abonamente');

-- Facturile demo sunt împărțite între cele două conturi.
INSERT INTO facturi (id, user_id, categorie_id, titlu, urgenta, platita, created_at) VALUES
  (1, 1, 1, 'Factură electricitate', 'mare', FALSE, NOW() - INTERVAL 6 DAY),
  (2, 1, 3, 'Abonament internet', 'medie', TRUE, NOW() - INTERVAL 5 DAY),
  (3, 1, 1, 'Factură apă', 'scazuta', FALSE, NOW() - INTERVAL 4 DAY),
  (4, 2, 2, 'Chirie', 'mare', FALSE, NOW() - INTERVAL 3 DAY),
  (5, 2, 3, 'Abonament telefon', 'scazuta', TRUE, NOW() - INTERVAL 2 DAY),
  (6, 2, NULL, 'Taxă administrare bloc', 'medie', FALSE, NOW() - INTERVAL 1 DAY);
