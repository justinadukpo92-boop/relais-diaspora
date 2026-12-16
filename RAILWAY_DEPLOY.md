# Déploiement sur Railway

## Prérequis

- Compte Railway (https://railway.app)
- Compte GitHub connecté

## Étapes de déploiement

### 1. Cloner le projet sur Railway

1. Allez sur https://railway.app
2. Cliquez sur "New Project" → "Deploy from GitHub repo"
3. Sélectionnez le repository `justinadukpo92-boop/relais-diaspora`
4. Sélectionnez la branche `develop` ou `main` après fusion du PR

### 2. Configurer les services

#### Service API (Laravel)

Railway détectera automatiquement le dossier `api` comme service Laravel via `nixpacks.toml`.

**Variables d'environnement requises :**

| Variable | Valeur | Description |
|----------|--------|-------------|
| `APP_ENV` | `production` | Environnement |
| `APP_KEY` | généré automatiquement | Clé d'application Laravel |
| `APP_URL` | `https://votre-app.railway.app` | URL de l'application |
| `DB_CONNECTION` | `pgsql` | Connexion PostgreSQL |
| `DB_HOST` | `${{Postgres.RAILWAY_PRIVATE_DOMAIN}}` | Host PostgreSQL Railway |
| `DB_PORT` | `5432` | Port PostgreSQL |
| `DB_DATABASE` | `${{Postgres.DATABASE}}` | Nom BDD Railway |
| `DB_USERNAME` | `${{Postgres.USERNAME}}` | User PostgreSQL |
| `DB_PASSWORD` | `${{Postgres.PASSWORD}}` | Password PostgreSQL |
| `REDIS_HOST` | `${{Redis.RAILWAY_PRIVATE_DOMAIN}}` | Host Redis Railway |
| `REDIS_PORT` | `6379` | Port Redis |
| `CACHE_DRIVER` | `redis` | Cache Redis |
| `SESSION_DRIVER` | `redis` | Session Redis |
| `QUEUE_CONNECTION` | `redis` | Queue Redis |
| `BROADCAST_CONNECTION` | `reverb` | Broadcast Reverb |
| `SANCTUM_TOKEN_EXPIRATION` | `60` | Expiration token Sanctum |

#### Service PostgreSQL

1. Cliquez sur "New Service" → "Database" → "PostgreSQL"
2. Railway créera automatiquement une instance PostgreSQL

#### Service Redis

1. Cliquez on "New Service" → "Database" → "Redis"
2. Railway créera automatiquement une instance Redis

### 3. Lancer les migrations

Une fois l'API déployée, exécutez les migrations :

1. Ouvrez le service API sur Railway
2. Cliquez sur "Console" ou "Exec"
3. Exécutez : `php artisan migrate --force`

### 4. Seeders (données de démonstration)

Optionnel, pour créer des données de test :

```bash
php artisan db:seed
```

### 5. Frontend

Le frontend peut être déployé de deux manières :

#### Option A : Déploiement séparé (Vercel/Netlify)

1. Déployer le dossier `frontend` sur Vercel ou Netlify
2. Configurer l'URL API dans `frontend/src/lib/api.ts` ou via variable d'environnement

#### Option B : Servir depuis l'API Laravel

Modifier le build Laravel pour inclure le frontend statique dans `public/` :

```bash
cd frontend
npm run build
cp -r dist ../api/public/
```

Puis redéployer l'API.

## Domaine personnalisé

1. Allez dans les settings du projet Railway
2. Cliquez sur "Domains"
3. Ajoutez votre domaine personnalisé
4. Configurez les DNS selon les instructions Railway

## Monitoring

- Logs disponibles dans l'onglet "Logs" de chaque service
- Métriques dans l'onglet "Metrics"
- Health check : `https://votre-app.railway.app/up`

## Limites du plan gratuit

- 500h d'exécution/mois
- 512MB RAM par service
- 1GB PostgreSQL
- Redis avec limitations
- Sleep après 15min d'inactivité (payant pour éviter)

## Backup

Railway effectue des backups automatiques pour PostgreSQL.
Pour exporter des données : `railway export`
