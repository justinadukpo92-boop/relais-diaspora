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

```bash
docker compose up 
```

## Comptes de démonstration

À venir (voir seeders Laravel à J2).

## Structure

docs/
  conception/     Modélisation, contrat API, diagrammes d'états
  ux/             Personas, parcours, maquettes
  journal/        Journal de bord individuel
  architecture/   Schéma Docker, ADR

  ```
