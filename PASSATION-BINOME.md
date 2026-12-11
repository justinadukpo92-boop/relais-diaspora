# RELAIS DIASPORA — NOTE DE PASSATION BACK-END

**De :** ALY KOFFI BRICE (pilote back-end J1–J4)
**À :** ADUKPO Kodzovi (pilote back-end J5–J8)
**Date :** 3 décembre 2026
**Objet :** État du back-end, merge des PR, et travail restant J5–J8

---

## 1. RESUME EXECUTIF

Le back-end J1–J4 est **complet, testé et poussé** sous forme de 7 pull requests
empilées sur le dépôt `justinadukpo92-boop/relais-diaspora`.

- 38 tests Feature PHPUnit verts (110 assertions)
- Cycle complet vérifié en conditions réelles sur Docker :
  inscription → OTP → demande → offre → mission → étapes → code de remise →
  confirmation paiement
- Aucun code des modules J5–J8 (chat, paiement PSP, appel, WAF blocage) n'est
  présent : ils sont **réservés au pilote back J5–J8**, conformément au planning.

**Action requise de ta part : merger les PR dans l'ordre, puis `git pull` sur
`develop` pour récupérer l'API complète avant d'attaquer le front J5.**

---

## 2. TABLEAU DES PR (ORDRE DE MERGE OBLIGATOIRE)

Les branches sont **empilées** : chaque branche contient les commits de la
précédente. Merger dans cet ordre :

| Ordre | PR | Branche | Contenu |
|-------|-----|---------|---------|
| 1 | #6 | `Brice/J2-docker-et-journal` | OPcache, Reverb, journal J2 |
| 2 | #7 | `Brice/J2-auth` | Auth F1 : register/login/OTP/me/logout + 10 tests |
| 3 | #8 | `Brice/J3-demandes` | Demandes F2 : list/publish/detail + 7 tests |
| 4 | #9 | `Brice/J4-offres` | Offres F3 : proposer/accepter/rejeter → mission + 9 tests |
| 5 | #10 | `Brice/J5-missions` | Missions F4 : états, preuves, code remise, confirm + 10 tests |
| 6 | #11 | `Brice/J6-paiements` | Journal + note de partage (le code paiement/chat a été retiré) |
| 7 | #13 | `Brice/J2b-socle` | Seeders démo + WAF ModSecurity détection + CI GitHub Actions |

> La PR #12 (`Brice/J7-chat-appel`) a été **fermée et sa branche supprimée** :
> le code chat/appel relevait de ton périmètre J5–J7 et a été retiré pour
> respecter le planning.

Après merge : `git checkout develop && git pull`.

---

## 3. CE QUI EST IMPLEMENTE (TON API EST PRETE)

### 3.1 Authentification (F1 — J2/J3)

| Endpoint | Rôle | Détail |
|----------|------|--------|
| `POST /api/v1/auth/register` | public | client → `active` ; intervenant → `pending` + profil créé |
| `POST /api/v1/auth/login` | public | vérifie le mot de passe, génère un OTP 6 chiffres (hashé, TTL 10 min, 5 essais) |
| `POST /api/v1/auth/verify-otp` | public | consomme l'OTP → retourne le **token Sanctum** |
| `GET /api/v1/auth/me` | auth | profil de l'utilisateur connecté |
| `POST /api/v1/auth/logout` | auth | révoque le token courant |

OTP **simulé** : le code est renvoyé dans la réponse JSON en dev
(config `auth.otp.expose_code` dans `.env`). En prod, brancher un vrai canal
SMS/mail — c'est prévu au contrat.

### 3.2 Demandes (F2 — J3)

| Endpoint | Détail |
|----------|--------|
| `GET /api/v1/requests` | Scoping par rôle : client → ses demandes ; intervenant → publiées uniquement ; admin → tout |
| `POST /api/v1/requests` | Réservé client (403 sinon). Les 4 types : `home_care`, `school_transport`, `admin_procedure`, `tech_repair`. Statut initial `published` |
| `GET /api/v1/requests/{id}` | Propriétaire ou intervenant (403 sinon). Inclut le client et les offres |

### 3.3 Offres (F3 — J3)

| Endpoint | Détail |
|----------|--------|
| `POST /api/v1/requests/{id}/offers` | Intervenant **validé uniquement** (`validated_at`), une offre par intervenant par demande (409 sinon), pas d'auto-offre sur sa propre demande |
| `GET /api/v1/requests/{id}/offers` | Liste des offres d'une demande |
| `POST /api/v1/offers/{id}/accept` | **Transaction** : crée la mission + le paiement `initiated` (montant figé = prix de l'offre) + code de remise hashé ; rejette automatiquement les autres offres |
| `POST /api/v1/offers/{id}/reject` | Rejet par le client |

### 3.4 Missions et suivi (F4 — J4)

| Endpoint | Détail |
|----------|--------|
| `GET /api/v1/missions` | Liste filtrée par rôle (déduit du token) et statut |
| `GET /api/v1/missions/{id}` | Détail complet + **contrepartie sans coordonnées** (règle anti-contact respectée : ni téléphone ni email exposés) |
| `POST /api/v1/missions/{id}/cancel` | `assigned` → annulation + refund automatique ; après → 409 (litige à gérer côté back-office) |
| `POST /api/v1/missions/{id}/steps` | Machine à états stricte : `assigned → in_progress → proof_deposited → in_route → delivered` ; la preuve exige photo ou note |
| `GET /api/v1/missions/{id}/delivery-code` | L'intervenant récupère le code de remise (chiffré `code_enc`) |
| `POST /api/v1/payments/{id}/confirm` | Client + code → `confirmed` + `payout_sent` ; intervenant → `closed` |

**Machine à états mission :**

```
assigned → in_progress → proof_deposited → in_route → delivered
                              ↓ (code client saisi)
                         confirmed → payout_sent → closed
```

---

## 4. TRAVAIL RESTANT — TON PERIMETRE J5–J8

### J5 — Chat (pilote back)

- `GET/POST /api/v1/missions/{id}/messages` : messages texte dans le fil de mission
- **Détection anti-contact** : bloquer tout message contenant téléphone, email,
  réseau social ; ne jamais stocker le message bloqué ; créer une
  `detection_alert` avec preuve (`original_hash` SHA-256 du message)
- Corpus de test (messages piégés + propres) et **mesure du rappel/précision**
  — c'est la preuve du soir J5
- Événements temps réel via **Reverb** (déjà installé, config `broadcasting.php`
  présente sur la PR #6 — à ajuster selon tes canaux)

### J6 — Paiement (pilote back)

- `POST /api/v1/payments` : initier le séquestre (vérifier que le montant =
  prix figé de l'offre, statut → `awaiting_funds`)
- `POST /api/v1/webhooks/psp` : **endpoint public sans Sanctum**, sécurisé par
  signature **HMAC-SHA256** + timestamp anti-rejeu ; idempotent via
  `payment_events` (table déjà en place, journal immuable)
- `POST /api/v1/payments/{id}/dispute` : ouverture de litige → statut `disputed`
- Simulateur PSP : commande `php artisan psp:simulate` ou endpoint de test
- **Preuve du soir J6** : succès, échec, rejeu (idempotence) et litige

### J7 — Appels et qualité (pilote back)

- `POST /api/v1/missions/{id}/call-token` : jeton **LiveKit** (JWT HS256),
  room isolée `mission_{id}` — jamais de room dérivable
- **WAF passage en blocage** : dans `docker-compose.yml`, passer
  `MODSEC_RULE_ENGINE` de `DetectionOnly` à `On` (commentaire en place)
- Analyses et rapports (preuve du soir : appel réussi, rapports)

### J8 — Livraison (ensemble)

- Images Docker de production, procédure de retour arrière
- Côté front : recette, guide utilisateur, vidéo de démonstration
- **Code gelé à la mi-journée**

---

## 5. COMPTES DE DEMONSTRATION

Mot de passe commun : `password`

| Email | Rôle | Statut |
|-------|------|--------|
| `client@relais.demo` | client | actif |
| `intervenant@relais.demo` | intervenant | **validé** (peut proposer des offres) |
| `intervenant2@relais.demo` | intervenant | en attente de validation |
| `responsable@relais.demo` | responsable | actif |
| `admin@relais.demo` | admin | actif |

Seed : `docker compose exec api php artisan migrate:fresh --seed`
(ou `php artisan db:seed` en local)

---

## 6. LANCER LA STACK EN LOCAL

```bash
git clone <repo> && cd relais-diaspora
cp api/.env.example api/.env   # puis php artisan key:generate dans api/
docker compose up -d --build
```

- Front/PWA : http://localhost:8080 (build `front/dist` requis — ton front J5)
- API : http://localhost:8080/api/v1/...
- Healthcheck : http://localhost:8080/up
- Ports dev publiés : PostgreSQL `127.0.0.1:5433`, Redis `127.0.0.1:6380`
  (évite les conflits avec d'éventuels services locaux)

---

## 7. REGLES DU BINOME (A RESPECTER)

1. **Branches** : `justin/...` pour toi, `Brice/...` pour moi
2. **`git pull` sur `develop` avant chaque nouvelle branche** — pour ne pas
   écraser le travail de l'autre
3. **Journal de bord** : `docs/journal/BR.md` (moi) / `docs/journal/AD.md` (toi),
   rempli **par jour** J1→J8
4. **Tests obligatoires** : aucun module sans tests Feature ; la CI GitHub
   Actions lance PHPUnit + lint YAML sur chaque PR
5. **Sécurité d'abord** : en cas de retard, on retire les modules S et C,
   **jamais les tests ni la sécurité**

---

## 8. POINTS D'ATTENTION / PIEGES CONNUS

1. **`code_enc` (amendement MLD à valider ensemble)** : la table
   `delivery_codes` stocke le code de remise **hashé** (`code_hash`, pour la
   vérification client) **et chiffré** (`code_enc`, pour que l'intervenant
   puisse l'afficher). Le hash seul ne permet pas l'affichage — c'est un
   ajout par rapport au MLD initial. `mld.sql` a été mis à jour ; à valider
   avec le formateur si besoin.

2. **Guard Sanctum en test** : le guard met l'utilisateur en cache entre
   requêtes d'un même test → appeler `Auth::forgetGuards()` entre les appels.

3. **`postJson`** : les headers passent en **3e argument**, pas le 2e.

4. **Implicit binding** : la route utilise `{serviceRequest}` (pas
   `{request}`) pour éviter le conflit avec `Illuminate\Http\Request`.

5. **`delivery_codes` et `mission_steps`** n'ont pas de timestamps →
   `$timestamps = false` sur les modèles.

6. **WAF ModSecurity** : l'image `owasp/modsecurity-crs` écoute sur **8080**
   en interne et utilise des **templates** nginx
   (`/etc/nginx/templates/conf.d/default.conf.template`) — ne pas remettre
   `listen 80` ni monter en `default.conf` classique.

7. **OPcache** : `validate_timestamps=0` en dev via mount — penser à
   `docker compose restart api` après modification du code PHP dans le
   conteneur.

8. **PR #6 et broadcasting** : `config/broadcasting.php` et
   `routes/channels.php` sont prévus pour Reverb ; ajuste les canaux selon
   ton implémentation chat J5.

9. **CI** : le workflow `.github/workflows/ci.yml` tourne PHPUnit sur PHP
   8.4 + sqlite `:memory:` — vérifie le premier run sur la PR #13 (preuve
   « pipeline vert » exigée à J2).

---

## 9. PROCHAINES ETAPES

1. Merger les PR #6 → #13 dans l'ordre
2. `git pull` sur develop, `docker compose up -d --build`
3. Vérifier : `php artisan test` (38 verts) + http://localhost:8080/up
4. Attaque du **front J5** (chat, avertissements, écran alertes) en
   parallèle du **back J5** (messages + détection)
5. Tenir le journal à jour chaque jour — c'est la preuve pour le formateur

**En cas de doute, on se synchronise avant J5.**

---

*Document généré le 03/12/2026 — Relais Diaspora, projet binôme J1–J8.*
