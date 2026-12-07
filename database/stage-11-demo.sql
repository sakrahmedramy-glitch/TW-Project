-- Opțional pentru un volum din Etapa 10 folosit local ca demo.
-- Activează contul inițial și creează al doilea cont fără a modifica facturile existente.
START TRANSACTION;

UPDATE users
SET nume = 'Ana Demo',
    parola_hash = '$2b$10$VQI2.rxQXDNF18AWZVBUR.qwxpbpVFYAHZ3cuPY0PbqAy2ExO.7Vq'
WHERE id = 1 AND email = 'demo@example.com' AND parola_hash = 'not-set-until-s11';

INSERT INTO users (nume, email, parola_hash)
SELECT 'Bogdan Demo', 'bogdan@example.com',
       '$2b$10$NOv1fY2xwoGbhua/wDHyGeF47jtyNMX9mk9vIG9QfAupX8jZlpcBW'
WHERE NOT EXISTS (SELECT 1 FROM users WHERE email = 'bogdan@example.com');

SET @bogdan_id = IF(ROW_COUNT() = 1, LAST_INSERT_ID(), NULL);
INSERT INTO facturi (user_id, titlu, urgenta, platita)
SELECT @bogdan_id, 'Taxă administrare bloc', 'medie', FALSE
WHERE @bogdan_id IS NOT NULL;

COMMIT;
