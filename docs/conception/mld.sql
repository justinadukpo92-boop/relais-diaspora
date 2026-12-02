-- =====================================================================
-- MLD — Relais Diaspora (PostgreSQL 16)
-- Généré depuis mcd.md — toute évolution DOIT être répercutée ici.
-- Conventions : BIGINT PK · montants XOF entiers · timestamps UTC (timestamptz)
-- =====================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto; -- gen_random_uuid() si besoin futur

-- ---------------------------------------------------------------------
-- 1. UTILISATEURS ET PROFILS
-- ---------------------------------------------------------------------

CREATE TABLE users (
    id            BIGSERIAL PRIMARY KEY,
    name          VARCHAR(120)  NOT NULL,
    email         VARCHAR(190)  NOT NULL UNIQUE,
    phone         VARCHAR(20)   NOT NULL UNIQUE,
    password_hash VARCHAR(255)  NOT NULL,
    role          VARCHAR(20)   NOT NULL
                  CHECK (role IN ('client','intervenant','responsable','admin')),
    status        VARCHAR(20)   NOT NULL DEFAULT 'pending'
                  CHECK (status IN ('pending','active','restricted')),
    created_at    TIMESTAMPTZ   NOT NULL DEFAULT now()
);

CREATE TABLE intervenant_profiles (
    id            BIGSERIAL PRIMARY KEY,
    user_id       BIGINT        NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    doc_ref       VARCHAR(64),
    validated_at  TIMESTAMPTZ,
    validated_by  BIGINT        REFERENCES users(id),   -- responsable ayant validé
    created_at    TIMESTAMPTZ   NOT NULL DEFAULT now(),
    updated_at    TIMESTAMPTZ   NOT NULL DEFAULT now()
);

-- Codes OTP de connexion (login en 2 étapes, OTP simulé en démo)
CREATE TABLE otp_codes (
    id           BIGSERIAL PRIMARY KEY,
    email        VARCHAR(190)  NOT NULL,
    code_hash    VARCHAR(255)  NOT NULL,          -- SHA-256 du code, jamais en clair
    attempts     SMALLINT      NOT NULL DEFAULT 0,
    expires_at   TIMESTAMPTZ   NOT NULL,
    consumed_at  TIMESTAMPTZ,
    created_at   TIMESTAMPTZ   NOT NULL DEFAULT now()
);
CREATE INDEX idx_otp_email ON otp_codes (email) WHERE consumed_at IS NULL;

-- ---------------------------------------------------------------------
-- 2. DEMANDES ET OFFRES
-- ---------------------------------------------------------------------

CREATE TABLE requests (
    id           BIGSERIAL PRIMARY KEY,
    client_id    BIGINT        NOT NULL REFERENCES users(id),
    type         VARCHAR(20)   NOT NULL
                 CHECK (type IN ('course','service','maison','construction')),
    title        VARCHAR(120)  NOT NULL,
    description  TEXT          NOT NULL,
    budget_xof   INTEGER       NOT NULL CHECK (budget_xof >= 0),
    location     VARCHAR(255)  NOT NULL,          -- adresse exacte : révélée après attribution
    deadline     TIMESTAMPTZ,
    status       VARCHAR(20)   NOT NULL DEFAULT 'published'
                 CHECK (status IN ('published','assigned','cancelled')),
    metadata     JSONB         NOT NULL DEFAULT '{}',  -- articles, surfaces, etc. selon le type
    created_at   TIMESTAMPTZ   NOT NULL DEFAULT now(),
    updated_at   TIMESTAMPTZ   NOT NULL DEFAULT now()
);
CREATE INDEX idx_requests_status  ON requests (status);
CREATE INDEX idx_requests_client  ON requests (client_id);
CREATE INDEX idx_requests_type    ON requests (type);

CREATE TABLE offers (
    id              BIGSERIAL PRIMARY KEY,
    request_id      BIGINT        NOT NULL REFERENCES requests(id) ON DELETE CASCADE,
    intervenant_id  BIGINT        NOT NULL REFERENCES users(id),
    price_xof       INTEGER       NOT NULL CHECK (price_xof >= 0),
    delay_hours     INTEGER       NOT NULL CHECK (delay_hours > 0),
    message         TEXT,
    status          VARCHAR(20)   NOT NULL DEFAULT 'pending'
                    CHECK (status IN ('pending','accepted','rejected')),
    created_at      TIMESTAMPTZ   NOT NULL DEFAULT now(),
    updated_at      TIMESTAMPTZ   NOT NULL DEFAULT now(),
    -- Un intervenant ne propose qu'une fois par demande
    UNIQUE (request_id, intervenant_id)
);
CREATE INDEX idx_offers_request     ON offers (request_id);
CREATE INDEX idx_offers_intervenant ON offers (intervenant_id);
CREATE INDEX idx_offers_status      ON offers (status);

-- ---------------------------------------------------------------------
-- 3. MISSIONS ET SUIVI
-- ---------------------------------------------------------------------

CREATE TABLE missions (
    id          BIGSERIAL PRIMARY KEY,
    request_id  BIGINT        NOT NULL UNIQUE REFERENCES requests(id),
    offer_id    BIGINT        NOT NULL UNIQUE REFERENCES offers(id),
    status      VARCHAR(32)   NOT NULL DEFAULT 'assigned'
                CHECK (status IN ('assigned','in_progress','proof_deposited',
                                  'in_route','delivered','confirmed','cancelled')),
    created_at  TIMESTAMPTZ   NOT NULL DEFAULT now(),
    updated_at  TIMESTAMPTZ   NOT NULL DEFAULT now()
);

CREATE TABLE mission_steps (
    id           BIGSERIAL PRIMARY KEY,
    mission_id   BIGINT        NOT NULL REFERENCES missions(id) ON DELETE CASCADE,
    status       VARCHAR(32)   NOT NULL,           -- étape atteinte (cf. mission-state.puml)
    note         TEXT,
    photo_path   VARCHAR(255),                    -- disque privé, jamais public
    recorded_at  TIMESTAMPTZ   NOT NULL DEFAULT now()
);
CREATE INDEX idx_steps_mission ON mission_steps (mission_id);

-- Code de remise à 6 chiffres : hashé, jamais stocké en clair.
-- revealed_at = moment où l'intervenant l'affiche dans son app ;
-- used_at    = moment où le client le saisit pour confirmer la remise.
CREATE TABLE delivery_codes (
    id           BIGSERIAL PRIMARY KEY,
    mission_id   BIGINT        NOT NULL UNIQUE REFERENCES missions(id) ON DELETE CASCADE,
    code_hash    VARCHAR(255)  NOT NULL,   -- vérification côté client (bcrypt)
    code_enc     TEXT,                     -- affichage côté intervenant (chiffré Laravel)
    revealed_at  TIMESTAMPTZ,
    used_at      TIMESTAMPTZ
);

-- ---------------------------------------------------------------------
-- 4. CHAT ET MODÉRATION
-- ---------------------------------------------------------------------

CREATE TABLE messages (
    id             BIGSERIAL PRIMARY KEY,
    mission_id     BIGINT        NOT NULL REFERENCES missions(id) ON DELETE CASCADE,
    sender_id      BIGINT        NOT NULL REFERENCES users(id),
    content        TEXT          NOT NULL,        -- déjà filtré (contacts masqués)
    original_hash  CHAR(64)      NOT NULL,        -- SHA-256 du message original = preuve
    created_at     TIMESTAMPTZ   NOT NULL DEFAULT now()
);
CREATE INDEX idx_messages_mission ON messages (mission_id, created_at);

CREATE TABLE detection_alerts (
    id          BIGSERIAL PRIMARY KEY,
    user_id     BIGINT        NOT NULL REFERENCES users(id),
    mission_id  BIGINT        REFERENCES missions(id),
    reason      VARCHAR(64)   NOT NULL,           -- phone | email | url | reseau_social...
    snippet     VARCHAR(255)  NOT NULL,           -- extrait bloqué (jamais le message entier)
    status      VARCHAR(20)   NOT NULL DEFAULT 'open'
                CHECK (status IN ('open','handled')),
    handled_by  BIGINT        REFERENCES users(id),
    handled_at  TIMESTAMPTZ,
    created_at  TIMESTAMPTZ   NOT NULL DEFAULT now()
);
CREATE INDEX idx_alerts_status ON detection_alerts (status);

-- ---------------------------------------------------------------------
-- 5. PAIEMENT SÉQUESTRE (SIMULÉ) ET LITIGES
-- ---------------------------------------------------------------------

CREATE TABLE payments (
    id           BIGSERIAL PRIMARY KEY,
    mission_id   BIGINT        NOT NULL UNIQUE REFERENCES missions(id),
    amount_xof   INTEGER       NOT NULL CHECK (amount_xof >= 0),
    -- 'refunded' ajouté : absent du dictionnaire initial mais requis par payment-state.puml
    status       VARCHAR(32)   NOT NULL DEFAULT 'initiated'
                 CHECK (status IN ('initiated','awaiting_funds','escrowed','payout_sent',
                                   'awaiting_confirmation','closed','disputed','refunded')),
    created_at   TIMESTAMPTZ   NOT NULL DEFAULT now(),
    updated_at   TIMESTAMPTZ   NOT NULL DEFAULT now()
);

-- Journal IMMUTABLE : append-only. Appliqué au niveau SQL :
-- aucun rôle applicatif ne doit avoir UPDATE/DELETE sur cette table.
CREATE TABLE payment_events (
    id          BIGSERIAL PRIMARY KEY,
    payment_id  BIGINT        NOT NULL REFERENCES payments(id),
    type        VARCHAR(64)   NOT NULL,           -- webhook_received | otp_confirmed | ...
    payload     JSONB         NOT NULL,
    created_at  TIMESTAMPTZ   NOT NULL DEFAULT now()
);
CREATE INDEX idx_payment_events_payment ON payment_events (payment_id);

CREATE TABLE disputes (
    id           BIGSERIAL PRIMARY KEY,
    payment_id   BIGINT        NOT NULL UNIQUE REFERENCES payments(id),
    opened_by    BIGINT        NOT NULL REFERENCES users(id),
    reason       TEXT          NOT NULL,
    decision     TEXT,
    decided_by   BIGINT        REFERENCES users(id),
    decided_at   TIMESTAMPTZ,
    created_at   TIMESTAMPTZ   NOT NULL DEFAULT now()
);

-- ---------------------------------------------------------------------
-- 6. ÉVALUATION, PUSH ET AUDIT
-- ---------------------------------------------------------------------

-- Un avis par partie et par mission (client note l'intervenant, et inversement)
CREATE TABLE reviews (
    id          BIGSERIAL PRIMARY KEY,
    mission_id  BIGINT        NOT NULL REFERENCES missions(id) ON DELETE CASCADE,
    author_id   BIGINT        NOT NULL REFERENCES users(id),
    rating      SMALLINT      NOT NULL CHECK (rating BETWEEN 1 AND 5),
    comment     TEXT,
    created_at  TIMESTAMPTZ   NOT NULL DEFAULT now(),
    UNIQUE (mission_id, author_id)
);

-- Abonnements Web Push (F15) : un endpoint par appareil/navigateur
CREATE TABLE push_subscriptions (
    id          BIGSERIAL PRIMARY KEY,
    user_id     BIGINT        NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    endpoint    TEXT          NOT NULL UNIQUE,
    p256dh_key  TEXT          NOT NULL,
    auth_key    TEXT          NOT NULL,
    created_at  TIMESTAMPTZ   NOT NULL DEFAULT now(),
    updated_at  TIMESTAMPTZ   NOT NULL DEFAULT now()
);
CREATE INDEX idx_push_user ON push_subscriptions (user_id);

-- Journal d'audit transverse (modération, décisions, actions sensibles)
CREATE TABLE audit_logs (
    id          BIGSERIAL PRIMARY KEY,
    actor_id    BIGINT        REFERENCES users(id),  -- NULL = action système
    action      VARCHAR(64)   NOT NULL,
    target      VARCHAR(120)  NOT NULL,             -- ex: 'user:42', 'payment:7'
    meta        JSONB         NOT NULL DEFAULT '{}',
    created_at  TIMESTAMPTZ   NOT NULL DEFAULT now()
);
CREATE INDEX idx_audit_actor  ON audit_logs (actor_id);
CREATE INDEX idx_audit_target ON audit_logs (target);
CREATE INDEX idx_audit_action ON audit_logs (action, created_at);
