# Relais Diaspora

PWA pour la diaspora : commander, suivre et payer (simulé) des courses et services au pays, sans jamais échanger de contacts personnels.

**Projet de fin de séquence — Simplon.co / ADN Golfe 1 — 8 jours**

## Binôme

| Rôle | Nom | Pilote J1-J4 | Pilote J5-J8 |
|------|-----|--------------|--------------|
| A    | ALY Koffi Brice  | Back-end  | Front-end |
| B    | ADUKPO Kodzovi   | Front-end | Back-end  |

## Stack

- **Back-end** : PHP 8.4 · Laravel · Sanctum · Reverb · Redis · PostgreSQL
- **Front-end** : React · TypeScript · Vite · Tailwind · TanStack Query
- **PWA** : vite-plugin-pwa (Workbox) · IndexedDB
- **Appels** : LiveKit (WebRTC)
- **Infra** : Docker Compose · Nginx · ModSecurity + OWASP CRS
- **Tests** : Pest · Vitest · Playwright · Lighthouse
- **CI/CD** : GitHub Actions

## Prérequis

- Docker Desktop
- Node.js 24 LTS
- Git

## Lancement

### Back-end (API Laravel, PostgreSQL, Redis)
```bash
docker compose up
```

### Front-end (PWA React)
```bash
cd frontend
npm install
npm run dev
```
*(Le front-end tournera sur http://localhost:5173)*

## Comptes de démonstration

Mot de passe commun : `password` (à changer en prod).

| Email | Rôle | Statut |
|---|---|---|
| client@relais.demo | client | actif |
| intervenant@relais.demo | intervenant | **validé** (peut proposer) |
| intervenant2@relais.demo | intervenant | en attente de validation |
| responsable@relais.demo | responsable | actif |
| admin@relais.demo | admin | actif |

Seed : `docker compose exec api php artisan migrate:fresh --seed`

## Structure

```text
docs/
  conception/     Modélisation, contrat API, diagrammes d'états
  ux/             Personas, parcours, maquettes
  journal/        Journal de bord individuel
  architecture/   Schéma Docker, ADR
```