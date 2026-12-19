# Déclaration d'usage des assistants IA

Conformément au cahier des charges, tout usage d'IA est déclaré et chaque ligne livrée doit pouvoir être expliquée en soutenance.

| Date | Auteur | Outil | Tâche | % conservé | Vérifié par | Explicable en soutenance |
|------|--------|-------|-------|------------|-------------|--------------------------|
| 02/12/2026 | ALY Koffi Brice | Devin (assistant IA) | J1 conception : analyse du CDC, rédaction MCD/MLD, révision OpenAPI, documentation | ~80 % (modèle relu et corrigé manuellement) | Relecture binôme + validation en PR | Oui — chaque choix du MCD/MLD est justifié dans mcd.md |
| 02/12/2026 | ADUKPO Kodzovi | DeepSeek (assistant IA) | J1 : Génération de la base du contrat OpenAPI et du dictionnaire de données | ~80 % (relu et adapté au projet) | ALY Koffi Brice | Oui — comprend la structure des tables et des routes |
| 02/12/2026 | ADUKPO Kodzovi | DeepSeek (assistant IA) | J1 : Analyse des menaces (STRIDE) pour le Chat, l'Appel et le Paiement | ~90 % (vérifié et complété) | ALY Koffi Brice | Oui — sait expliquer chaque menace et sa parade |
| 03/12/2026 | ADUKPO Kodzovi | DeepSeek (assistant IA) | J2 : Initialisation React, configuration Tailwind et PWA | ~80 % (relu et testé) | ALY Koffi Brice | Oui — sait expliquer la structure des composants |
| 04/12/2026 | ADUKPO Kodzovi | DeepSeek (assistant IA) | J3/J4 : Code des composants UI (Login, Home, Tracking, etc.) | ~90 % (adapté aux maquettes) | ALY Koffi Brice | Oui — maîtrise le JSX et Tailwind |
| 07/12/2026 | ADUKPO Kodzovi | DeepSeek (assistant IA) | J5 : Chat (MessageController), service ContactDetector et corpus de 60 messages | ~85 % (relu, corrigé et testé) | Tests automatisés + relecture binôme | Oui — sait expliquer la normalisation, les regex et le calcul du rappel |
| 08/12/2026 | ADUKPO Kodzovi | DeepSeek (assistant IA) | J5/J6 : AlertController, DisputeController et routes associées | ~85 % (relu et adapté) | Relecture binôme | Oui — comprend le contrôle d'accès par rôle |
| 09/12/2026 | ADUKPO Kodzovi | DeepSeek (assistant IA) | J6 : WebhookController (HMAC, idempotence) et PspSimulatorController | ~80 % (vérifié et testé en curl) | Relecture binôme | Oui — sait expliquer la signature HMAC et l'idempotence |
| 10/12/2026 | ADUKPO Kodzovi | DeepSeek (assistant IA) | J7 : CallController (jeton court, identité masquée), WAF et test Playwright | ~85 % (testé) | Relecture binôme | Oui — comprend l'expiration du jeton et le rôle du WAF |