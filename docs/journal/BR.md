# Journal de bord — ALY Koffi Brice

## J1 — Conception (back)

### Fait
- Cloné le dépôt, checkout `develop`, branche `feature/J1-conception-back` créée.
- Lu et analysé : `README.md`, `backlog.md`, `docs/conception/dictionnaire.md`, `openapi.yaml`, `mission-state.puml`, `payment-state.puml`, `AI_USAGE.md`.
- Rédigé le **MCD** (`docs/conception/mcd.md`) — 16 entités, relations et justification des choix structurants.
- Rédigé le **MLD** (`docs/conception/mld.sql`) — DDL PostgreSQL 16 complet, exécutable.
- Mis à jour `docs/conception/README.md` : écarts détectés, hypothèses à valider, endpoints API manquants.
- Exporté `mcd.pdf` (mermaid-cli) et `mld.pdf` pour le dossier jury.
- Déclaré l'usage de l'assistant IA dans `AI_USAGE.md` (exigence CDC).
- Rédigé `docs/architecture/README.md` : schéma Docker 3 réseaux (edge/app/data), inventaire des services, 5 ADR.

### Bloqué
- Export PDF des diagrammes : Mermaid n'est pas exportable en PDF sans outil dédié (Looping/Draw.io non scriptables ici) — à traiter avec le binôme (capture ou mermaid-cli).
- 7 questions ouvertes transmises au binôme (code de remise, avis bilatéraux, OTP démo, statut `restricted`, PSP simulé, périmètre back-office, format MCD attendu).

### Compris
- Le cœur du métier = machine à états mission × séquestre paiement ; les deux diagrammes puml font foi pour les transitions.
- La règle « aucun contact personnel » s'appuie sur `messages.original_hash` (preuve) + `detection_alerts` (modération).
- Le contrat API actuel ne permet pas de créer une mission (pas d'acceptation d'offre) — révision obligatoire avant J2.

### Prochaine étape
- Réviser `openapi.yaml` : ajouter endpoints offres/missions/avis/litiges/auth/back-office.
- Faire valider les 5 hypothèses par le binôme.
- Exporter MCD/MLD en PDF pour le dossier jury.

## J2 — Implémentation back (init)

### Fait
- `git pull` sur develop (PR #1, #2, #3 mergées + maquettes et STRIDE du binôme récupérées).
- Installé Laravel 13 (PHP 8.4.26) dans `api/` + Laravel Sanctum (auth par tokens).
- Rédigé 10 migrations couvrant les 16 tables du MLD : users étendu (phone/role/status), otp_codes, intervenant_profiles, requests, offers, missions, mission_steps, delivery_codes (hashé), messages (original_hash), detection_alerts, payments, payment_events (append-only), disputes, reviews (UNIQUE mission+author), push_subscriptions, audit_logs.
- Écrit `docker-compose.yml` : 3 réseaux edge/app/data — nginx (PWA + /api + /app Reverb), api PHP-Apache, reverb, worker, scheduler, postgres:16, redis:7.
- Écrit `api/Dockerfile` (PHP 8.4 + pgsql + redis + opcache) et `docker/nginx/default.conf`.
- Installé `laravel/reverb` + broadcasting/channels ; configuré `.env`/`.env.example` (pgsql, redis, reverb).
- **Stack validée en conditions réelles** : 10/10 migrations sur PostgreSQL 16, `/up` 200, proxy `/api` OK, reverb up.

### Bloqué
- Docker Desktop non démarré au départ → démarré manuellement.
- Port 5432 déjà occupé par un PostgreSQL local → postgres publié sur `127.0.0.1:5433`, redis sur `6380` (localhost uniquement).
- `reverb:install` interactif → exécuté manuellement (config broadcast + canaux).

### Compris
- Le mount Windows de `./api` rend PHP très lent (~20s/requête) → OPcache + `validate_timestamps=0` en dev → ~2s.
- Le volume `./api` shadow le `/var/www/html` de l'image → le `vendor/` de l'hôte est utilisé dans le conteneur (extensions PHP fournies par l'image).

### Prochaine étape
- Endpoints auth F1 : `POST /auth/register`, `/auth/login`, `/auth/verify-otp`, `GET /auth/me` (OTP simulé).
- Modèles Eloquent + Form Requests + tests Pest sur les premiers endpoints.
- Branche suivante : `Brice/J3-auth` (convention de nommage validée avec le binôme).
### Fait
- Cloné le dépôt, checkout `develop`, branche `feature/J1-conception-back` créée.
- Lu et analysé : `README.md`, `backlog.md`, `docs/conception/dictionnaire.md`, `openapi.yaml`, `mission-state.puml`, `payment-state.puml`, `AI_USAGE.md`.
- Rédigé le **MCD** (`docs/conception/mcd.md`) — 16 entités, relations et justification des choix structurants.
- Rédigé le **MLD** (`docs/conception/mld.sql`) — DDL PostgreSQL 16 complet, exécutable.
- Mis à jour `docs/conception/README.md` : écarts détectés, hypothèses à valider, endpoints API manquants.
- Exporté `mcd.pdf` (mermaid-cli) et `mld.pdf` pour le dossier jury.
- Déclaré l'usage de l'assistant IA dans `AI_USAGE.md` (exigence CDC).
- Rédigé `docs/architecture/README.md` : schéma Docker 3 réseaux (edge/app/data), inventaire des services, 5 ADR.

### Bloqué
- Export PDF des diagrammes : Mermaid n'est pas exportable en PDF sans outil dédié (Looping/Draw.io non scriptables ici) — à traiter avec le binôme (capture ou mermaid-cli).
- 7 questions ouvertes transmises au binôme (code de remise, avis bilatéraux, OTP démo, statut `restricted`, PSP simulé, périmètre back-office, format MCD attendu).

### Compris
- Le cœur du métier = machine à états mission × séquestre paiement ; les deux diagrammes puml font foi pour les transitions.
- La règle « aucun contact personnel » s'appuie sur `messages.original_hash` (preuve) + `detection_alerts` (modération).
- Le contrat API actuel ne permet pas de créer une mission (pas d'acceptation d'offre) — révision obligatoire avant J2.

### Prochaine étape
- Réviser `openapi.yaml` : ajouter endpoints offres/missions/avis/litiges/auth/back-office.
- Faire valider les 5 hypothèses par le binôme.
- Exporter MCD/MLD en PDF pour le dossier jury.
