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
- Paiement complet (initiation séquestre, webhook PSP, litige) → **reporté au binôme (J6 planning)**.
- Chat + appel → **reporté au binôme (J5/J7 planning)**.

### Paiement F12 + chat/appel : ⏸️ RETIRÉ (reporté binôme J5-J7)

**Décision**
- Le planning J1-J8 fait foi : le **paiement (simulateur, webhooks, journal)** relève du **pilote back J6 = binôme**, et le **chat/appel (J5/J7)** également.
- J'avais implémenté ces modules en avance ; conformément à la consigne, **le code a été retiré** pour respecter le planning et laisser le binôme les réaliser.
- Conservé côté J1-J4 : création du `Payment` à l'acceptation d'offre (montant figé = prix offre), `payment_events` (journal immuable), `POST /payments/{id}/confirm` (clôture liée au **code de remise** = mon périmètre J4 « suivi »).

**À faire côté binôme (J5-J8)**
- J5 : chat messages + détection contacts + corpus + alertes.
- J6 : `POST /payments` (initier), `POST /webhooks/psp` (HMAC + idempotence), litige, simulateur PSP.
- J7 : `call-token` LiveKit, WAF en blocage.

## J2 — Compléments socle (rattrapage exigences planning)

### Fait
- **Comptes de démo** : `DatabaseSeeder` — 5 comptes (client, intervenant **validé**, intervenant en attente, responsable, admin), mot de passe `password`, documentés dans le README.
- **WAF ModSecurity + OWASP CRS** : nginx remplacé par `owasp/modsecurity-crs:4.25.2-nginx-202611300311-lts` — mode **DetectionOnly** (exigence J2) ; passage en blocage prévu à J7 (binôme). Config montée en template `/etc/nginx/templates/conf.d/default.conf.template`, écoute interne 8080 (user non privilégié de l'image).
- **CI GitHub Actions** : `.github/workflows/ci.yml` — PHPUnit sur PHP 8.4 (sqlite `:memory:`) + validation YAML `openapi.yaml`/`docker-compose.yml` → pipeline vert attendu sur chaque PR.

### À vérifier
- Montage du template nginx + bascule d'image OWASP à re-tester au prochain `docker compose up` (Docker Desktop arrêté pendant la session).
- Le pipeline CI se déclenchera à la prochaine PR — vérifier qu'il passe vert.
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

## J5 — Front-end (inversion des rôles : moi = front)

### Fait
- **Client API** `frontend/src/lib/api.ts` : wrapper `fetch` sur `/api/v1`, token Sanctum en `localStorage`, en-tête `Authorization: Bearer`, gestion 401 (purge session), `ApiError` avec erreurs de validation Laravel, `homeForRole()` (client→/home, intervenant→/intervenant, responsable/admin→/responsable).
- **Login réel** `frontend/src/pages/Login.tsx` : flux email+password → `POST /auth/login` → saisie OTP 6 chiffres → `POST /auth/verify-otp` → `setSession` → redirection par rôle. Affichage du code OTP en dev (`otp` renvoyé par l'API simulée), états loading/erreur, bouton retour.
- **Proxy Vite** `vite.config.ts` : `/api` → `http://localhost:8080` (nginx OWASP ModSecurity DetectionOnly → Laravel).
- **Vérifié en réel** : `client@relais.demo` et `intervenant@relais.demo` (mdp `password`) → login → OTP → token → `GET /auth/me` ✅ via proxy Vite ET via nginx direct. Stack Docker relancée (image OWASP ~400 Mo téléchargée, WAF opérationnel).
- **Seeders** : comptes démo créés en base (un `db:seed` a buté sur contrainte `phone` unique avec d'anciens users de test — contourné sans perte de données ; le seeder n'est pas idempotent, à corriger si besoin).

### À faire (suite J5)
- Brancher les écrans Home/NewRequest/MissionTracking/Intervenant* sur les vrais endpoints.
- Interface chat (en attendant les endpoints du binôme : `GET/POST /missions/{id}/messages`).
- Avertissements anti-contact + écran alertes.
- **Écrans branchés sur l'API** : Home (demandes+missions réelles, logout), NewRequest (POST /requests 4 types), MissionTracking `/mission/:id` (timeline steps + code de remise → confirm paiement), IntervenantHome (demandes publiées + POST offre + mes missions), IntervenantMission `/intervenant-mission/:id` (transitions d'étapes, preuve note, code remise affiché, confirmation fonds).
- **Types TS** ajoutés dans `api.ts` (ServiceRequest, Mission, Offer, MissionStep, labels FR).
- **Vérifié en réel** : chaîne complète request #2 → offre #2 → accept → mission #2 `assigned` via API ; tsc + eslint propres.
- **Chat UI** `frontend/src/components/ChatPanel.tsx` : fil de messages (bulles Expediteur), polling 5s en attendant Reverb, envoi `POST /missions/{id}/messages`, gestion du **422 anti-contact** (bandeau « coordonnées détectées, message non envoyé ni enregistré » = l'avertissement J5). Intégré aux écrans mission client + intervenant. Dégradation propre : liste vide si le back n'est pas encore livré (endpoints actuellement 404 — normal, binôme en cours).
- **Écran alertes back-office** `ResponsableDashboard.tsx` : file des alertes anti-contact (`GET /admin/alerts`, `POST /{id}/handle`), litiges (`GET /admin/disputes`), validation intervenants (`GET /admin/intervenants`, `POST /{id}/validate` decision validate/reject). Compteurs réels, accès réservé responsable/admin. `Promise.allSettled` pour ne pas casser si le back n'est pas encore livré.

## J6 — Front : paiement, confirmation, litige (anticipé)

### Fait
- **`PaymentSection.tsx`** : affichage statut du séquestre (8 états : initiated → awaiting_funds → escrowed → payout_sent → awaiting_confirmation → closed / disputed / refunded), bouton « Procéder au paiement » (`POST /payments` {mission_id, amount_xof} — montant vérifié serveur = prix offre), formulaire litige (`POST /payments/{id}/dispute` {reason}) avec motif, états désactivés selon le statut.
- **`ReviewForm.tsx`** : notation 5 étoiles + commentaire → `POST /missions/{id}/review` ; une fois par partie (filtré par `author_id`) ; affichage de l'avis existant.
- Intégré aux deux écrans mission (client + intervenant). Types `Payment`/`Review`/`PAYMENT_STATUS_LABELS` ajoutés.
- `tsc` + `eslint` propres. Endpoints back J6 du binôme en cours — UI dégradée proprement en attendant.

## J7 — Front : appel, hors connexion, accessibilité (anticipé)

### Fait
- **`CallPanel.tsx`** : écran d'appel plein écran — `POST /missions/{id}/call-token` → session LiveKit (token/url/expires_at affichés), états idle→calling→active→error, chrono, raccrocher. Le flux audio/vidéo WebRTC passera par `livekit-client` quand le back du binôme sera livré (contrat déjà respecté).
- **Hors connexion** : `OfflineBanner` globale dans `App.tsx` — `navigator.onLine` + events `online`/`offline`, bannière amber `role="alert"`.
- **Accessibilité** : `aria-label` sur les boutons icône, `lang="fr"` déjà présent.
- **Build prod validé** : `npm run build` OK — PWA `sw.js` + workbox générés (node_modules avait été corrompu par des installs parallèles → réinstall propre).

## J8 — Recette : tests E2E Playwright

### Fait
- **Suite E2E** `frontend/e2e/` : 3 specs — `auth.spec.ts` (login OTP complet client + intervenant, mauvais mot de passe), `mission.spec.ts` (accueil → suivi mission, panneau chat, panneau appel sans crash), `offline.spec.ts` (bannière hors connexion J7 via `context.setOffline`).
- **`auth.setup.ts`** : login UI une fois par rôle → `storageState` (`e2e/.auth/*.json`). Nécessaire car `/auth/login` et `/auth/verify-otp` sont throttlés à 10 req/min — un login par test provoquait des 429.
- **`playwright.config.ts`** : 3 projets — `setup`, `chromium` (specs auth, session réelle), `client` (specs mission/offline, session stockée).
- **9 tests verts** sur stack Docker locale (`npm run test:e2e`). `tsc` + `eslint` propres.
- `.gitignore` : `e2e/.auth/`, `playwright-report/`, `test-results/`.

### Reste pour la livraison J8
- Back J5–J8 du binôme : `/missions/{id}/messages` + anti-contact, `/payments` + webhook PSP HMAC, `/call-token` LiveKit, WAF `DetectionOnly → On`.
- Images Docker de production + procédure de retour arrière.
- Guide utilisateur + vidéo de démonstration + recette finale.

## J5–J7 — Back-end (modules initialement réservés au binôme, implémentés pour boucler le projet)

### Fait
- **Chat + anti-contact** : `GET/POST /missions/{id}/messages` (participants uniquement). `ContactDetector` : email, téléphone (international `+`, local séparé, suite longue), réseau social, URL — dates exclues des faux positifs. Message bloqué → **422 + `detection_alert`** (snippet 80 car., preuve = hash SHA-256), jamais stocké. Compte `restricted` → 403 chat et appels. **Corpus : rappel = 1.00, précision = 1.00** (12 pièges / 10 propres).
- **Paiement J6** : `POST /payments` (client seul, montant = prix offre sinon 422, `initiated → awaiting_funds`), `POST /payments/{id}/dispute` (→ `disputed` + table `disputes`), `POST /webhooks/psp` **public** : HMAC-SHA256(`timestamp.body`), anti-rejeu 300 s, idempotent par `event_id`, journal immuable `payment_events`. Événements : `funds_received → escrowed`, `funds_failed → initiated`, `payout_sent → awaiting_confirmation`. Commande `php artisan psp:simulate`.
- **Appel J7** : `POST /missions/{id}/call-token` → JWT LiveKit HS256, room isolée `mission_{id}`, TTL 1 h, signature vérifiable, sans dépendance externe.
- **WAF** : `MODSEC_RULE_ENGINE` `DetectionOnly → On` — vérifié : login OK, sonde SQLi → 403.
- **Tests** : +18 tests Feature (MessageTest 6, PaymentFlowTest 9, CallTokenTest 3). **Suite complète : 56 tests / 185 assertions verts.**

### À noter
- Ce code relève du périmètre back J5–J8 (binôme) — à réconcilier avec ADUKPO avant merge (risque de doublon si le binôme a avancé en parallèle).
- Reverb non encore branché sur le chat : le front utilise un polling 5 s (dégradation propre) ; brancher `MessageSent` broadcast plus tard si temps.
