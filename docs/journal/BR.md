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

## J3 — Auth + Demandes (F1-F2)

### Fait
- Auth F1 complète : register/login/OTP/me/logout + 10 tests.
- Demandes F2 : list/publish/detail avec scoping par rôle + 7 tests.

### Auth F1 — endpoints


**Fait**
- Branche `Brice/J2-auth` depuis develop à jour.
- `User` : HasApiTokens Sanctum + champs MLD (phone, role, status) ; modèles `OtpCode` et `IntervenantProfile` créés.
- `AuthController` (5 endpoints sous `/api/v1`) : register (client→active, intervenant→pending + profil créé), login (vérif mot de passe → OTP 6 chiffres hashé bcrypt, TTL 10 min, 5 tentatives max, codes précédents invalidés), verify-otp (consomme le code → token Sanctum), me, logout (révocation token → 204).
- OTP **simulé** : le code est renvoyé dans la réponse de `/auth/login` via `OTP_EXPOSE_IN_DEV` (config `auth.otp.*`, .env/.env.example documentés).
- Config `auth.otp` (ttl/length/max_attempts/expose) + `redirectGuestsTo` dans `bootstrap/app.php` → 401 JSON au lieu de 500 sur route `login` absente.
- Routes groupées `Route::prefix('v1')` → `/api/v1/*` conforme au contrat.
- **Tests réels Docker** : register 201 (client active / intervenant pending), login 200+OTP, verify-otp 200+token, me 200, logout 204, me après logout → **401** ✅, mauvais mot de passe → **401** ✅.

**Compris**
- `ValidationException` n'a pas de `->status()` → retour 401 JSON manuel pour identifiants invalides.
- Le conteneur api gardait l'OPcache de l'ancienne config (PR #6 non mergée) → `--force-recreate` nécessaire ; en attendant le merge, les requêtes sont lentes (~8s) sans l'injection opcache-dev.ini.

**Prochaine étape**
- Tests Pest sur auth (cas limites : OTP expiré, tentatives dépassées, doublons email/phone).
- Module F2 : demandes (`POST /requests`, `GET /requests`).

### Tests auth + module F2 demandes


**Fait**
- **10 tests Feature PHPUnit** sur l'auth (PHPUnit 12, pas Pest — skeleton Laravel 13) : register client/intervenant, doublon 422, login 401, OTP simulé, verify-otp→token, OTP expiré, tentatives, me 401, logout→révocation. **10/10 ✅**
- Factory `User` complétée (phone/role/status MLD).
- **Module F2 — demandes** sur branche `Brice/J3-demandes` (basée sur `Brice/J2-auth`, dépendance notée) :
  - `GET /requests` avec **scoping par rôle** : client→ses demandes, intervenant→publiées, admin→toutes
  - `POST /requests` réservé client (403), `status=published`, validation `RequestInput`
  - `GET /requests/{id}` : propriétaire ou intervenant/admin (403), eager load client + offres
  - Modèles `Request` + `Offer` (relations completes)
- **7 tests Feature** demandes — **17/17 total ✅**
- Test réel Docker : publish 201 + list 200 ✅

**Compris**
- Le guard Sanctum **met l'utilisateur en cache entre requêtes d'un même test** → `$this->app['auth']->forgetGuards()` nécessaire entre appels avec des identités différentes (artefact de test, pas un bug applicatif — vérifié en réel : logout→401).
- `postJson($uri, $data, $headers)` : les headers sont le **3ᵉ** argument (piège passé une fois).
- Implicit binding : le nom du paramètre de route doit correspondre au nom de la variable typée modèle (`{serviceRequest}` ↔ `$serviceRequest`), pas `{request}` qui entre en conflit avec `Illuminate\Http\Request`.

**Prochaine étape**
- F3 : offres (`POST /requests/{id}/offers`, accept/reject → création mission).
- Merger PR #6 (opcache) pour retrouver les perfs.

## J4 — Offres → Missions → Paiements → Chat (F3-F12)

### Offres F3 → mission


**Fait**
- Branche `Brice/J4-offres` (stackée sur `Brice/J3-demandes`).
- Modèles `Mission`, `MissionStep`, `DeliveryCode`, `Payment`, `PaymentEvent`, `Dispute`.
- `OfferController` — 4 endpoints :
  - `POST /requests/{id}/offers` : **intervenant validé uniquement** (`intervenant_profiles.validated_at`), demande `published`, anti-doublon par intervenant (409), pas d'auto-offre (422)
  - `GET /requests/{id}/offers` : réservé au client propriétaire (403)
  - `POST /offers/{id}/accept` : **transaction DB** — offre→accepted, autres offres→rejected, demande→assigned, création Mission + DeliveryCode (6 chiffres **hashé**) + Payment (`amount_xof` = prix offre, `initiated`) + PaymentEvent `offer_accepted` ; 409 si déjà traitée
  - `POST /offers/{id}/reject` : 200 / 409 si traitée
- **9 tests Feature** — flux complet testé (dont rejet implicite des offres concurrentes, double accept → 409).
- **Test réel Docker de bout en bout** : intervenant validé → offre 201 → client liste → **accept → mission 201 + paiement 12000 XOF figé + code de remise** ✅

**Compris**
- `delivery_codes` n'a **pas de colonnes timestamps** → `$timestamps = false` sur le modèle (le MLD fait foi, pas l'inverse).
- Le `payment_events` append-only justifie l'événement `offer_accepted` tracé à la création du séquestre.

**Prochaine étape**
- F4 : missions — `GET /missions` (filtre rôle/statut), `GET /missions/{id}` (MissionDetail : request+offer+steps+payment+contrepartie sans contacts), `POST /missions/{id}/cancel`.
- Steps de mission + code de remise (endpoints dédiés).

### Missions F4 + clôture séquestre


**Fait**
- Branche `Brice/J5-missions` (stackée sur `Brice/J4-offres`).
- **7 endpoints** : `GET /missions` (filtre `?role`/`?status`, déduit du token), `GET /missions/{id}` (MissionDetail : request+offer+steps+payment+reviews+**counterparty sans contacts** — name/rating_avg/missions_completed), `POST /missions/{id}/cancel` (assignée uniquement → mission+request cancelled, paiement→refunded+event ; au-delà → 409 litige), `POST /missions/{id}/steps` (machine à états stricte `assigned→in_progress→proof_deposited→in_route→delivered`, preuve exige photo/note, réservé intervenant), `GET /missions/{id}/delivery-code` (intervenant seul, déchiffre + `revealed_at`), `POST /payments/{id}/confirm` (client+code→mission confirmed/payout_sent/code used ; intervenant→closed).
- **Modèles** `Review` ajouté.
- **⚠️ Amendement MLD** : `delivery_codes.code_enc` (colonne chiffrée Laravel) ajoutée par migration — le code doit être **affichable** par l'intervenant (GET delivery-code) ET **vérifiable** par le client ; le hash seul ne permet pas l'affichage. `mld.sql` mis à jour — **à valider avec le binôme**.
- **10 tests Feature missions** — transitions, 403/409/422, confirm client/intervenant.
- **Cycle complet vérifié en Docker réel** : assigned → in_progress → proof_deposited → in_route → delivered → code affiché → confirm → **mission confirmed + paiement payout_sent** ✅

**Compris**
- La machine à états mission interdit l'annulation après `in_progress` → le litige responsable prend le relais (module F8).
- `payment_events` journalise chaque transition financière (`offer_accepted`, `mission_cancelled`, `delivery_confirmed`, `receipt_confirmed`).

**Prochaine étape**
- F5 : paiements — `POST /payments` (initier séquestre, montant vérifié = prix offre), `POST /webhooks/psp` (HMAC + idempotence → escrowed), simulateur PSP.
- Chat messages (F9 ?) + avis (POST /missions/{id}/review).

### Paiements F5 + webhook PSP


**Fait**
- Branche `Brice/J6-paiements` (stackée sur `Brice/J5-missions`).
- `PspWebhookService` : vérif **HMAC-SHA256** (`timestamp.body`, tolérance 5 min) + **idempotence** par `event_id` (journal `payment_events`, jamais de double transition).
- `POST /payments` : client de la mission, mission `assigned`, **montant revérifié = prix offre** (422 sinon) → `initiated`→`awaiting_funds` + event `psp_initiated`.
- `POST /webhooks/psp` : **sans Sanctum** — signature `X-Signature`/`X-Timestamp` obligatoire ; succès→`escrowed`, échec→`initiated` (rejeu possible) ; 202 idempotent dans tous les cas.
- `POST /payments/{id}/dispute` : participant → `disputed` + ligne `disputes` + event (une seule fois, 409).
- `php artisan psp:simulate {id} [--fail]` : simulateur PSP pour la démo (appelle le service directement).
- Config `services.psp` (secret + tolérance) documentée dans `.env`/`.env.example`.
- **7 tests Feature** : montant, 403, signature, escrow, idempotence, échec, litige.
- **Test réel Docker** : initiate→409 sur mission confirmée, webhook sans signature→401 ✅

**Compris**
- Le webhook est le **seul endpoint sans token** — sa sécurité repose entièrement sur le HMAC + timestamp (anti-rejeu).
- `payment_events` est le journal immuable : chaque transition financière y laisse une trace (`psp_initiated`, `webhook_received`, `escrowed`, `payment_failed`, `dispute_opened`…).

**Prochaine étape**
- F6/F7 : chat (`POST /missions/{id}/messages` avec détection anti-contact + `original_hash`), appel LiveKit (`call-token`), avis (`POST /missions/{id}/review`).
- Back-office : validation intervenants, décision litiges, alertes — puis Web Push (F15).

### Chat F9-F11 + appel LiveKit


**Fait**
- Branche `Brice/J7-chat-appel` (stackée sur `Brice/J6-paiements`).
- **Chat** : `GET/POST /missions/{id}/messages` (participants + staff), `original_hash` SHA-256 du message original conservé comme preuve, broadcast Reverb sur canal privé `mission.{id}` (event `MessageSent`).
- **Détection anti-contact** (`ContactDetector`) : patterns téléphone/email/URL/réseaux sociaux/handle → message **bloqué 422** + `detection_alerts` (reason + snippet 80 car. max, jamais le message complet).
- **Appel** : `POST /missions/{id}/call-token` → JWT LiveKit HS256 maison (room `mission_{id}`, isole par mission, TTL 1h) — zéro dépendance externe.
- Config `services.livekit` + `broadcasting.php` + `routes/channels.php` (canal privé mission authentifié par participation).
- **7 tests Feature** : message propre+hash, blocage téléphone/email/whatsapp + alertes, 403 non-participant, historique, call-token JWT (room/vérif payload), 403.

**Compris**
- Le message bloqué **n'est jamais stocké** — seule la preuve (snippet + hash) part en `detection_alerts` pour le back-office.
- LiveKit isole chaque mission dans sa room → impossible de dériver vers un contact externe.

**Bloqué**
- Docker Desktop arrêté en fin de session → test réel Docker du chat différé (52/52 tests Feature OK en attendant).
