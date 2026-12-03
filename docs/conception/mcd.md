# MCD — Relais Diaspora

Modèle Conceptuel de Données. Ce document fait foi pour le MLD (`mld.sql`).
Règles : identifiants `BIGINT` auto-incrémentés · montants entiers FCFA (XOF) ·
horodatages UTC · aucun contact personnel stocké en clair.

> Outil : Mermaid `erDiagram` (équivalent Looping ; export PDF à fournir au jury).

## Diagramme

```mermaid
erDiagram
    UTILISATEUR ||--o| PROFIL_INTERVENANT : "possède si intervenant"
    UTILISATEUR ||--o{ DEMANDE : "publie (client)"
    UTILISATEUR ||--o{ OFFRE : "soumet (intervenant)"
    UTILISATEUR ||--o{ MESSAGE : "envoie"
    UTILISATEUR ||--o{ ALERTE_DETECTION : "déclenche"
    UTILISATEUR ||--o{ AVIS : "rédige"
    UTILISATEUR ||--o{ LITIGE : "ouvre / décide"
    UTILISATEUR ||--o{ JOURNAL_AUDIT : "est acteur de"

    DEMANDE ||--o{ OFFRE : "reçoit"
    DEMANDE ||--o| MISSION : "donne lieu à"
    OFFRE ||--o| MISSION : "est acceptée en"

    MISSION ||--o{ ETAPE_MISSION : "trace"
    MISSION ||--|| CODE_REMISE : "possède"
    MISSION ||--o{ MESSAGE : "contient"
    MISSION ||--o| PAIEMENT : "est réglée par"
    MISSION ||--o{ AVIS : "reçoit (2 max)"
    MISSION ||--o{ LITIGE : "via paiement"

    PAIEMENT ||--o{ EVENEMENT_PAIEMENT : "journalise"
    PAIEMENT ||--o| LITIGE : "peut déclencher"

    UTILISATEUR {
        bigint id PK
        varchar name
        varchar email UK
        varchar phone UK
        varchar password_hash
        enum role "client|intervenant|responsable|admin"
        enum status "pending|active|restricted"
        timestamp created_at
    }

    PROFIL_INTERVENANT {
        bigint id PK
        bigint user_id FK,UK
        varchar doc_ref
        timestamp validated_at
        bigint validated_by FK
    }

    DEMANDE {
        bigint id PK
        bigint client_id FK
        enum type "course|service|maison|construction"
        varchar title
        text description
        int budget_xof
        varchar location
        timestamp deadline
        enum status "published|assigned|cancelled"
        jsonb metadata
        timestamp created_at
    }

    OFFRE {
        bigint id PK
        bigint request_id FK
        bigint intervenant_id FK
        int price_xof
        int delay_hours
        text message
        enum status "pending|accepted|rejected"
        timestamp created_at
    }

    MISSION {
        bigint id PK
        bigint request_id FK,UK
        bigint offer_id FK,UK
        enum status "assigned|in_progress|proof_deposited|in_route|delivered|confirmed|cancelled"
        timestamp created_at
        timestamp updated_at
    }

    ETAPE_MISSION {
        bigint id PK
        bigint mission_id FK
        varchar status
        text note
        varchar photo_path
        timestamp recorded_at
    }

    CODE_REMISE {
        bigint id PK
        bigint mission_id FK,UK
        varchar code_hash
        timestamp revealed_at
        timestamp used_at
    }

    MESSAGE {
        bigint id PK
        bigint mission_id FK
        bigint sender_id FK
        text content
        char original_hash "SHA-256 preuve"
        timestamp created_at
    }

    ALERTE_DETECTION {
        bigint id PK
        bigint user_id FK
        bigint mission_id FK
        varchar reason "phone|email|lien..."
        varchar snippet
        enum status "open|handled"
        timestamp created_at
    }

    PAIEMENT {
        bigint id PK
        bigint mission_id FK,UK
        int amount_xof
        enum status "initiated|awaiting_funds|escrowed|payout_sent|awaiting_confirmation|closed|disputed|refunded"
        timestamp created_at
        timestamp updated_at
    }

    EVENEMENT_PAIEMENT {
        bigint id PK
        bigint payment_id FK
        varchar type
        jsonb payload
        timestamp created_at "APPEND ONLY"
    }

    LITIGE {
        bigint id PK
        bigint payment_id FK,UK
        bigint opened_by FK
        text reason
        text decision
        bigint decided_by FK
        timestamp decided_at
        timestamp created_at
    }

    AVIS {
        bigint id PK
        bigint mission_id FK
        bigint author_id FK
        smallint rating "1-5"
        text comment
        timestamp created_at
    }

    JOURNAL_AUDIT {
        bigint id PK
        bigint actor_id FK
        varchar action
        varchar target
        jsonb meta
        timestamp created_at
    }

    CODE_OTP {
        bigint id PK
        varchar email
        varchar code_hash
        int attempts
        timestamp expires_at
        timestamp consumed_at
        timestamp created_at
    }

    ABONNEMENT_PUSH {
        bigint id PK
        bigint user_id FK
        varchar endpoint UK
        text p256dh_key
        text auth_key
        timestamp created_at
    }
```

## Choix structurants

| Choix | Justification |
|---|---|
| `DEMANDE` 1—N `OFFRE`, `OFFRE` 1—1 `MISSION` | Une demande reçoit plusieurs offres ; une seule est acceptée → une mission. Les offres non retenues passent `rejected`. |
| `MISSION` 1—1 `PAIEMENT` | Un séquestre par mission ; le montant est **figé** à l'acceptation de l'offre (jamais saisi par le client — corrige le risque de sous-paiement). |
| `MISSION` 1—N `AVIS` (max 2) | Client **et** intervenant notent chacun l'autre → `UNIQUE(mission_id, author_id)` au lieu de `UNIQUE(mission_id)`. |
| `EVENEMENT_PAIEMENT` en append-only | Journal immuable : aucune UPDATE/DELETE (règle CDC + note puml). |
| `CODE_REMISE.code_hash` | Le code à 6 chiffres n'est jamais stocké en clair ; `reveal` horodaté pour tracer qui l'a vu et quand. |
| `CODE_OTP` dédié | Absence dans le dictionnaire initial — requis par `/auth/login` + `/verify-otp`. Hashé, tentatives limitées, expiration courte. |
| `ABONNEMENT_PUSH` | Requis par F15 (Web Push) — absent du dictionnaire initial. |
| `users.status = restricted` | Utilisateur restreint : connexion possible, mais chat/appels désactivés (modération F10). |
