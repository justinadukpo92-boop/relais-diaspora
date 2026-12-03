# Architecture — Relais Diaspora

## Vue d'ensemble : 3 réseaux Docker isolés

```mermaid
flowchart TB
    subgraph EDGE["Réseau edge (public)"]
        NGINX[Nginx + ModSecurity/OWASP CRS]
        PWA[PWA React/Vite build statique]
    end

    subgraph APP["Réseau app (interne)"]
        API[Laravel API - PHP-FPM]
        REVERB[Laravel Reverb - WebSocket]
        PSP[PSP Simulator - webhook HMAC]
        WORKER[Queue worker]
        SCHED[Scheduler cron]
    end

    subgraph DATA["Réseau data (privé)"]
        PG[(PostgreSQL 16)]
        RD[(Redis - cache/queue/broadcast)]
    end

    CLIENT((Client PWA)) -->|HTTPS 443| NGINX
    NGINX -->|/api/*| API
    NGINX -->|/ws/*| REVERB
    NGINX -->|/*| PWA
    API --> PG
    API --> RD
    API -->|callback signé| PSP
    PSP -->|webhook| API
    WORKER --> PG
    WORKER --> RD
    SCHED --> API
    REVERB --> RD
```

## Rôle de chaque réseau

| Réseau | Contenu | Exposition |
|---|---|---|
| **edge** | Nginx (reverse proxy + WAF ModSecurity/OWASP CRS), fichiers statiques de la PWA | Seul réseau joignable depuis Internet (ports 80/443) |
| **app** | API Laravel, Reverb (WebSocket chat/notifications), simulateur PSP, worker de files, scheduler | Interne uniquement — jamais exposé directement |
| **data** | PostgreSQL 16, Redis | Privé — aucun port publié sur l'hôte |

## Services détaillés

| Service | Image | Rôle | Dépend de |
|---|---|---|---|
| `nginx` | nginx:alpine + ModSecurity | Reverse proxy, TLS, sert la PWA buildée, route `/api` → api, `/ws` → reverb | edge |
| `web` (PWA) | node build → nginx statique | Application React/Vite (PWA installable) | edge |
| `api` | php:8.4-fpm + Laravel | API REST v1 (Sanctum), webhooks PSP, logique métier | app → data |
| `reverb` | même image api | WebSocket (chat temps réel, notifications F15) | app → data |
| `psp-simulator` | Laravel route dédiée ou micro-service | Simule le PSP : génère les webhooks signés HMAC | app → api |
| `worker` | même image api | `queue:work` — mails, push, tâches async | app → data |
| `scheduler` | même image api | `schedule:run` cron (nettoyage OTP, timeouts missions) | app |
| `postgres` | postgres:16 | Base unique `relais_diaspora` (MLD = mld.sql) | data |
| `redis` | redis:7-alpine | Cache, files d'attente, driver Reverb | data |

## Décisions structurantes (ADR à détailler)

| # | Décision | Justification |
|---|---|---|
| ADR-1 | **3 réseaux Docker** et non un seul | Isolation : la base n'est jamais exposée, l'API ne reçoit que du trafic passé par le WAF. Requis par le CDC (ModSecurity/OWASP CRS). |
| ADR-2 | **Reverb** (WebSocket Laravel) plutôt que Pusher | Auto-hébergé, pas de service externe payant, cohérent avec la stack Sanction/Laravel. |
| ADR-3 | **PSP simulé dans le même projet** | Pas de vrai agrégateur de paiement au Togo pour la démo — endpoint dédié avec signature HMAC identique à un vrai PSP. |
| ADR-4 | **PostgreSQL unique** (pas une DB par module) | Contrairement à TogoPatrim (microservices), ici monolithe modulaire : une DB, des tables cloisonnées par domaine. |
| ADR-5 | **Sanctum tokens opaques** (pas JWT) | Plus simple à révoquer, suffisant pour une PWA mono-backend. |

## Variables d'environnement clés (extrait)

```env
APP_ENV=local|production
DB_CONNECTION=pgsql / DB_HOST=postgres / DB_DATABASE=relais_diaspora
REDIS_HOST=redis
REVERB_HOST=0.0.0.0 / REVERB_PORT=8080
PSP_WEBHOOK_SECRET=...        # clé HMAC partagée api <-> psp-simulator
LIVEKIT_API_KEY=...           # appels audio/vidéo (F11)
VAPID_PUBLIC_KEY=...          # Web Push (F15)
```

## Points d'attention J2

- Le `docker-compose.yml` n'existe pas encore — à créer sur `feature/J2-init`.
- La PWA est buildée par le binôme (React/Vite) — le service `web` la sert en statique.
- ModSecurity + OWASP CRS : profil paranoia niveau 1 pour la démo (éviter les faux positifs).



## 4. Analyse des menaces (Méthode STRIDE)

Conformément au CDC, voici l'analyse des menaces pour les 3 piliers critiques du projet : le Chat, l'Appel et le Paiement.

| Menace STRIDE | Chat (Messagerie) | Appel Audio (LiveKit) | Paiement (Séquestre) |
| :--- | :--- | :--- | :--- |
| **S**poofing (Usurpation) | Vol de token Sanctum. | Vol du jeton LiveKit. | Faux webhook du PSP. |
| **T**ampering (Altération) | Modification du message côté client. | Injection de flux audio pirate. | Modification du montant en base. |
| **R**epudiation (Répudiation) | Nier avoir envoyé un message. | Nier avoir passé un appel. | Nier avoir validé la livraison. |
| **I**nformation Disclosure (Fuite) | **Exposition des numéros de téléphone.** | Fuite des adresses IP via WebRTC. | Fuite des données bancaires. |
| **D**enial of Service (Déni) | Spam de messages. | Saturation des serveurs TURN. | Blocage des fonds indéfiniment. |
| **E**levation of Privilege (Élévation) | Accès au chat d'une mission tierce. | Écoute d'un appel sans être participant. | Forcer un passage à l'état "Clôturé". |

### Parades implémentées :
- **Chat** : Filtrage côté serveur (détection de contacts) avant diffusion, et historique en base de données.
- **Appel** : Jeton de courte durée délivré aux seuls participants, identité masquée (pseudonyme), relais TURN en ligne pour masquer les adresses IP.
- **Paiement** : Machine à états stricte côté serveur, webhook signé HMAC, idempotence et journal immuable (`payment_events`).
