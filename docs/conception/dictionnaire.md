# Dictionnaire de données — Relais Diaspora

Ce document définit le schéma de la base de données PostgreSQL.
Règles générales : tous les identifiants sont des `BIGINT` auto-incrémentés. Les montants sont des entiers en FCFA (XOF). Les horodatages sont en UTC.

## 1. Utilisateurs et Profils

### Table `users`
| Champ | Type | Contraintes | Description |
|---|---|---|---|
| `id` | BIGINT | PK, AUTO_INCREMENT | Identifiant unique |
| `name` | VARCHAR(120) | NOT NULL | Nom complet |
| `email` | VARCHAR(190) | UNIQUE, NOT NULL | Email de connexion (masqué aux autres) |
| `phone` | VARCHAR(20) | UNIQUE, NOT NULL | Téléphone (masqué aux autres) |
| `password_hash` | VARCHAR(255) | NOT NULL | Mot de passe haché (bcrypt) |
| `role` | ENUM | NOT NULL | `client`, `intervenant`, `responsable`, `admin` |
| `status` | ENUM | DEFAULT 'pending' | `pending`, `active`, `restricted` |
| `created_at` | TIMESTAMP | DEFAULT NOW() | Date d'inscription |

### Table `intervenant_profiles`
| Champ | Type | Contraintes | Description |
|---|---|---|---|
| `id` | BIGINT | PK | Identifiant |
| `user_id` | BIGINT | FK `users.id`, UNIQUE | Lien vers le compte |
| `doc_ref` | VARCHAR(64) | | Référence de la pièce d'identité (fictive) |
| `validated_at` | TIMESTAMP | NULL | Date de validation par le responsable |

## 2. Demandes et Offres

### Table `requests`
| Champ | Type | Contraintes | Description |
|---|---|---|---|
| `id` | BIGINT | PK | Identifiant |
| `client_id` | BIGINT | FK `users.id`, NOT NULL | Le client qui publie |
| `type` | ENUM | NOT NULL | `course`, `service`, `maison`, `construction` |
| `title` | VARCHAR(120) | NOT NULL | Titre de la demande |
| `description` | TEXT | NOT NULL | Détail de la mission |
| `budget_xof` | INT | CHECK (>= 0) | Budget plafond (FCFA) |
| `location` | VARCHAR(255) | NOT NULL | Lieu (adresse exacte révélée après attribution) |
| `deadline` | TIMESTAMP | NULL | Date limite souhaitée |
| `status` | ENUM | DEFAULT 'published' | `published`, `assigned`, `cancelled` |
| `metadata` | JSONB | DEFAULT '{}' | Champs spécifiques au type (ex: liste articles) |

### Table `offers`
| Champ | Type | Contraintes | Description |
|---|---|---|---|
| `id` | BIGINT | PK | Identifiant |
| `request_id` | BIGINT | FK `requests.id` | Demande ciblée |
| `intervenant_id` | BIGINT | FK `users.id` | Intervenant qui propose |
| `price_xof` | INT | CHECK (>= 0) | Prix proposé |
| `delay_hours` | INT | CHECK (> 0) | Délai proposé en heures |
| `message` | TEXT | NULL | Message d'accompagnement |
| `status` | ENUM | DEFAULT 'pending' | `pending`, `accepted`, `rejected` |

## 3. Missions et Suivi

### Table `missions`
| Champ | Type | Contraintes | Description |
|---|---|---|---|
| `id` | BIGINT | PK | Identifiant |
| `request_id` | BIGINT | FK `requests.id`, UNIQUE | Demande d'origine |
| `offer_id` | BIGINT | FK `offers.id`, UNIQUE | Offre acceptée |
| `status` | ENUM | DEFAULT 'assigned' | `assigned`, `in_progress`, `proof_deposited`, `in_route`, `delivered`, `confirmed`, `cancelled` |

### Table `mission_steps`
| Champ | Type | Contraintes | Description |
|---|---|---|---|
| `id` | BIGINT | PK | Identifiant |
| `mission_id` | BIGINT | FK `missions.id` | Mission concernée |
| `status` | VARCHAR(32) | NOT NULL | L'état atteint |
| `note` | TEXT | NULL | Commentaire de l'intervenant |
| `photo_path` | VARCHAR(255) | NULL | Chemin disque privé de la preuve photo |
| `recorded_at` | TIMESTAMP | DEFAULT NOW() | Date de l'étape |

### Table `delivery_codes`
| Champ | Type | Contraintes | Description |
|---|---|---|---|
| `id` | BIGINT | PK | Identifiant |
| `mission_id` | BIGINT | FK `missions.id`, UNIQUE | Mission concernée |
| `code_hash` | VARCHAR(255) | NOT NULL | Code à 6 chiffres haché |
| `used_at` | TIMESTAMP | NULL | Date d'utilisation (si saisi) |

## 4. Chat et Modération

### Table `messages`
| Champ | Type | Contraintes | Description |
|---|---|---|---|
| `id` | BIGINT | PK | Identifiant |
| `mission_id` | BIGINT | FK `missions.id` | Mission concernée |
| `sender_id` | BIGINT | FK `users.id` | Expéditeur |
| `content` | TEXT | NOT NULL | Contenu après filtrage (contacts masqués) |
| `original_hash` | CHAR(64) | NOT NULL | Hash SHA-256 du message original (preuve) |
| `created_at` | TIMESTAMP | DEFAULT NOW() | Date d'envoi |

### Table `detection_alerts`
| Champ | Type | Contraintes | Description |
|---|---|---|---|
| `id` | BIGINT | PK | Identifiant |
| `user_id` | BIGINT | FK `users.id` | Utilisateur ayant déclenché l'alerte |
| `mission_id` | BIGINT | FK `missions.id`, NULL | Mission concernée (si applicable) |
| `reason` | VARCHAR(64) | NOT NULL | Type de détection (ex: `phone`, `email`) |
| `snippet` | VARCHAR(255) | NOT NULL | Extrait du message bloqué |
| `status` | ENUM | DEFAULT 'open' | `open`, `handled` |

## 5. Paiement et Litiges

### Table `payments`
| Champ | Type | Contraintes | Description |
|---|---|---|---|
| `id` | BIGINT | PK | Identifiant |
| `mission_id` | BIGINT | FK `missions.id`, UNIQUE | Mission concernée |
| `amount_xof` | INT | CHECK (>= 0) | Montant total séquestré |
| `status` | ENUM | DEFAULT 'initiated' | `initiated`, `awaiting_funds`, `escrowed`, `payout_sent`, `awaiting_confirmation`, `closed`, `disputed` |
| `created_at` | TIMESTAMP | DEFAULT NOW() | Date d'initiation |

### Table `payment_events` (Journal immuable - Append Only)
| Champ | Type | Contraintes | Description |
|---|---|---|---|
| `id` | BIGINT | PK | Identifiant |
| `payment_id` | BIGINT | FK `payments.id` | Paiement concerné |
| `type` | VARCHAR(64) | NOT NULL | Ex: `webhook_received`, `otp_confirmed` |
| `payload` | JSONB | NOT NULL | Données brutes de l'événement |
| `created_at` | TIMESTAMP | DEFAULT NOW() | Date de l'événement (JAMAIS modifié ni supprimé) |

### Table `disputes`
| Champ | Type | Contraintes | Description |
|---|---|---|---|
| `id` | BIGINT | PK | Identifiant |
| `payment_id` | BIGINT | FK `payments.id`, UNIQUE | Paiement en litige |
| `opened_by` | BIGINT | FK `users.id` | Auteur du litige |
| `reason` | TEXT | NOT NULL | Motif |
| `decision` | TEXT | NULL | Décision du responsable |
| `decided_by` | BIGINT | FK `users.id`, NULL | Responsable ayant tranché |
| `decided_at` | TIMESTAMP | NULL | Date de la décision |

## 6. Évaluation et Audit

### Table `reviews`
| Champ | Type | Contraintes | Description |
|---|---|---|---|
| `id` | BIGINT | PK | Identifiant |
| `mission_id` | BIGINT | FK `missions.id`, UNIQUE | Mission concernée |
| `author_id` | BIGINT | FK `users.id` | Auteur de l'avis |
| `rating` | SMALLINT | CHECK (1 <= rating <= 5) | Note |
| `comment` | TEXT | NULL | Commentaire |

### Table `audit_logs`
| Champ | Type | Contraintes | Description |
|---|---|---|---|
| `id` | BIGINT | PK | Identifiant |
| `actor_id` | BIGINT | FK `users.id`, NULL | Auteur de l'action (NULL si système) |
| `action` | VARCHAR(64) | NOT NULL | Action réalisée |
| `target` | VARCHAR(120) | NOT NULL | Entité ciblée (ex: `user:42`) |
| `meta` | JSONB | DEFAULT '{}' | Détails de l'action |
| `created_at` | TIMESTAMP | DEFAULT NOW() | Date de l'action |