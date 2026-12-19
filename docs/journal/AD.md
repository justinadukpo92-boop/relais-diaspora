# Journal de bord — ADUKPO Kodzovi

## J1 — Conception (front)
### Fait
- Création du dépôt Git et des branches.
- Rédaction de la base OpenAPI, dictionnaire de données et diagrammes d'états.
- Conception des 7 maquettes (Figma).

## J2 — Socle Front-end
### Fait
- Initialisation de React + Vite + TypeScript.
- Configuration de Tailwind CSS (v4) et React Router.
- Configuration de la PWA (manifest, service worker, icônes).

## J3 — Demandes
### Fait
- Création des écrans Login, Home (Client) et NewRequest (avec les 4 onglets).
- Navigation fonctionnelle entre les pages.

## J4 — Suivi et Inversion
### Fait
- Création des écrans MissionTracking, Intervenant (Accueil + Détail) et Responsable.
- Validation de la PR #15.
- **Inversion des rôles** : Fin de mon mandat Front-end. Je passe sur le Back-end (J5-J8).

### Compris
- L'utilité de la méthode STRIDE pour anticiper les failles.
- La force du travail en binôme via Git (Pull Requests).

## J5 — Back-end : Chat, Détection et Alertes
### Fait
- Création du modèle `Message` et du `MessageController`.
- Développement du service `ContactDetector` (regex téléphone, email, réseaux sociaux, contournement).
- Création du corpus de 60 messages et mesure : **Rappel 96,67 %**, **Précision 100 %**.
- Création du modèle `DetectionAlert` et de l'`AlertController` (back-office responsable).
- Correction des dépendances Docker (PHP 8.4, `composer install`, clé APP_KEY).

### Bloqué / Résolu
- Problème de cache OPcache et de permissions sur `laravel.log` sous Docker : résolu via `optimize:clear`, `chmod` et redémarrage des conteneurs.

### Compris
- L'injection de dépendances dans les contrôleurs Laravel.
- L'importance de tester l'API indépendamment du front (Tinker, curl).

## J6 — Back-end : Paiement séquestre et Litiges
### Fait
- Création du `WebhookController` avec vérification de signature HMAC et idempotence.
- Création du `PspSimulatorController` pour simuler un paiement réussi.
- Test complet du flux : initiation → webhook → séquestre (`escrowed`).
- Création du `DisputeController` et ajout de la colonne `status` dans la table `disputes`.
- Test du flux de litige : ouverture par le client, résolution par le responsable (`pay_intervenant`).

### Compris
- Le fonctionnement d'une machine à états côté serveur.
- La différence entre cache de configuration Laravel et code PHP.

## J7 — Appel audio, WAF et Tests
### Fait
- Création du `CallController` : génération d'un jeton à courte durée (10 min), réservé aux participants, identité masquée (`user-ID`).
- Activation du WAF ModSecurity + OWASP CRS en mode blocage (`On`).
- Preuve de blocage WAF : injection SQL bloquée en `403 Forbidden`.
- Ajout du test Playwright (`frontend/tests/e2e.spec.ts`) validant le blocage d'un numéro par l'API.
- Rédaction du dossier de sécurité `docs/securite/README.md` (Livrable L5).
- Clôture du ticket GitHub #25 (endpoints vérifiés).

### Compris
- Le rôle d'un WAF en frontal et ses limites (WebSocket/WebRTC).
- La mise en place d'un test E2E API avec Playwright.