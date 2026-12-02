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
