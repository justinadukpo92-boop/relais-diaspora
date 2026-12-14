# Dossier de Sécurité — Relais Diaspora

Ce document regroupe les preuves des mesures de sécurité mises en place, conformément au Cahier des Charges.

## 1. Analyse des menaces (STRIDE)
L'analyse STRIDE a été réalisée et est disponible dans `docs/architecture/README.md`. Elle couvre les menaces sur le Chat, les Appels et le Paiement.

## 2. Détection des contacts (F10)
Le moteur de détection a été testé avec un corpus de 60 messages.
- **Corpus** : `api/tests/corpus_detection.php`
- **Résultats** :
  - Vrais positifs : 29
  - Faux positifs : 0
  - Faux négatifs : 1
  - **Rappel : 96,67 %** (Objectif CDC : ≥ 90 %)
  - **Précision : 100 %** (Objectif CDC : ≥ 85 %)

## 3. Pare-feu Applicatif (WAF)
Le WAF ModSecurity (avec OWASP CRS) est configuré en mode blocage (`On`) dans le `docker-compose.yml`.
- **Preuve de blocage** : Une requête contenant une injection SQL (`id=1 OR 1=1`) a été envoyée à l'API et a été bloquée par Nginx avec une erreur `403 Forbidden`.

## 4. Paiement et Litiges
- Le journal des paiements (`payment_events`) est immuable (append-only).
- Le webhook PSP est sécurisé par une signature HMAC.
- Le flux de litige a été testé : ouverture par le client, résolution par le responsable.

## 5. Tests Automatisés
- Les tests Playwright vérifient que le chat bloque bien les numéros de téléphone (`frontend/tests/e2e.spec.ts`).