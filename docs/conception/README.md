# Conception — Modélisation & API

## Livrables J1

- `mcd.md` — Modèle Conceptuel de Données (Mermaid `erDiagram`, 16 entités)
- `mcd.mmd` / `mcd.pdf` — source Mermaid et export PDF du MCD (dossier jury)
- `mld.sql` — Modèle Logique de Données : DDL PostgreSQL 16 complet et exécutable
- `mld.pdf` — export PDF du MLD pour le dossier jury
- `openapi.yaml` — contrat API v1 (révision en cours, voir « Écarts API »)
- `payment-state.puml` — machine à états paiement
- `mission-state.puml` — machine à états mission
- `dictionnaire.md` — dictionnaire de données initial (complété par le MLD)

## Écarts détectés et corrigés dans le MLD

| # | Écart du dictionnaire initial | Correction MLD |
|---|---|---|
| 1 | Pas de stockage OTP | Table `otp_codes` (hash SHA-256, tentatives, expiration) |
| 2 | Pas de statut `refunded` | Ajouté à `payments.status` (requis par payment-state.puml) |
| 3 | `reviews.mission_id UNIQUE` → 1 seul avis | `UNIQUE(mission_id, author_id)` → client et intervenant notent chacun |
| 4 | Pas d'abonnements push | Table `push_subscriptions` (requis par F15) |
| 5 | `amount_xof` fourni par le client | Documenté : montant **figé côté serveur** à l'acceptation de l'offre |
| 6 | Pas de `validated_by` sur intervenant | Ajouté (traçabilité de la validation responsable) |
| 7 | Alertes sans traitement | `handled_by` / `handled_at` sur `detection_alerts` |

## Écarts API à traiter (révision openapi.yaml)

Endpoints manquants pour rendre le contrat implémentable :

- `GET /requests/{id}` — détail d'une demande
- `GET /requests/{id}/offers` — liste des offres (côté client)
- `POST /offers/{id}/accept` et `POST /offers/{id}/reject` — **critique** : sans eux aucune mission ne peut naître
- `GET /missions`, `GET /missions/{id}` — suivi (le front en a besoin à J2)
- `POST /missions/{id}/cancel` — annulation client
- `POST /missions/{id}/review` — dépôt d'avis
- `POST /payments/{id}/dispute` — ouverture de litige
- `GET /auth/me`, `POST /auth/logout`, `POST /auth/refresh`
- Back-office (rôle `responsable`) : validation intervenants, file de litiges, file d'alertes — **aucun endpoint dans la spec actuelle**
- `bearerFormat: JWT` → Sanctum émet des tokens opaques : correction cosmétique de la spec

## Hypothèses en attente de validation binôme

1. **Code de remise** : affiché à l'intervenant dans son app (`reveal`), saisi par le client à la remise → `used_at`.
2. **OTP démo** : code fixe `000000` hors production, ou renvoyé dans la réponse quand `APP_ENV=local`.
3. **`status = restricted`** : connexion autorisée, chat/appels bloqués (modération F10).
4. **PSP simulé** : endpoint Laravel dédié dans le même dépôt (`/api/v1/webhooks/psp` reçoit ses callbacks signés HMAC).
5. **Montant paiement** : dérivé de `offers.price_xof` de l'offre acceptée — `amount_xof` en entrée sert uniquement de contrôle (422 si ≠).
