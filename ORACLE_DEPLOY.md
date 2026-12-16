# Déploiement sur Oracle Cloud Always Free

## Pourquoi Oracle Cloud Always Free ?

- ✅ **2 VPS ARM gratuits** (24GB RAM, 4 OCPU)
- ✅ **200GB stockage gratuit** (Block Volume)
- ✅ **PostgreSQL gratuit** (20GB)
- ✅ **Sans limitation d'heures** (toujours actif)
- ✅ **Pas de sleep** après inactivité
- ❌ Nécessite carte de crédit (sans frais)

## Prérequis

- Compte Oracle Cloud (https://www.oracle.com/cloud/free/)
- Carte de crédit (pour vérification, pas de frais)
- SSH client
- Domaine (optionnel)

## Étape 1 : Créer un compte Oracle Cloud

1. Allez sur https://www.oracle.com/cloud/free/
2. Cliquez sur "Sign Up"
3. Remplissez les informations (carte de crédit requise pour vérification)
4. Sélectionnez "Always Free" lors de l'inscription
5. Confirmez votre email

## Étape 2 : Créer une instance Compute (VPS)

1. Connectez-vous à Oracle Cloud Console
2. Allez dans "Compute" → "Instances"
3. Cliquez "Create Instance"
4. Configurez :
   - **Name** : `relais-diaspora`
   - **Compartment** : Sélectionnez votre compartment
   - **Shape** : VM.Standard.E4.Flex (Always Free)
     - OCPU : 4 (max gratuit)
     - Memory : 24GB (max gratuit)
   - **Image** : Oracle Linux 8 ou Ubuntu 22.04
   - **SSH Key** : Ajoutez votre clé publique SSH
   - **Networking** :
     - Create new VCN
     - Public IP : Assigné automatiquement
5. Cliquez "Create"

Attendez ~5-10 minutes pour que l'instance soit prête.

## Étape 3 : Se connecter au VPS

```bash
ssh -i ~/.ssh/votre_key opc@IP_PUBLIQUE
```

## Étape 4 : Installer Docker et Docker Compose

```bash
# Mettre à jour le système
sudo dnf update -y

# Installer Docker
sudo dnf install -y docker

# Démarrer Docker
sudo systemctl start docker
sudo systemctl enable docker

# Ajouter l'utilisateur au groupe docker
sudo usermod -aG docker opc

# Installer Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose

# Vérifier
docker --version
docker-compose --version
```

## Étape 5 : Cloner le projet

```bash
# Créer le répertoire
mkdir -p /var/www/relais-diaspora
cd /var/www/relais-diaspora

# Cloner le projet
git clone https://github.com/justinadukpo92-boop/relais-diaspora.git .
```

## Étape 6 : Configurer l'environnement

```bash
cd api
cp .env.example .env
nano .env
```

Modifier les variables :
```env
APP_ENV=production
APP_DEBUG=false
APP_URL=https://votre-domaine.com

# Utiliser la BDD Oracle Cloud ou PostgreSQL sur le VPS
DB_CONNECTION=pgsql
DB_HOST=127.0.0.1
DB_PORT=5432
DB_DATABASE=relais_diaspora
DB_USERNAME=relais
DB_PASSWORD=mot_de_passe_secure

# Rediser sera installé localement
REDIS_HOST=127.0.0.1
REDIS_PORT=6379
```

## Étape 7 : Installer PostgreSQL sur le VPS

```bash
sudo dnf install -y postgresql postgresql-server postgresql-contrib

# Initialiser PostgreSQL
sudo postgresql-setup initdb
sudo systemctl start postgresql
sudo systemctl enable postgresql

# Créer la base de données
sudo -u postgres psql <<EOF
CREATE DATABASE relais_diaspora;
CREATE USER relais WITH PASSWORD 'mot_de_passe_secure';
GRANT ALL PRIVILEGES ON DATABASE relais_diaspora TO relais;
EOF
```

## Étape 8 : Installer Redis

```bash
sudo dnf install -y redis
sudo systemctl start redis
sudo systemctl enable redis
```

## Étape 9 : Lancer l'application

```bash
cd /var/www/relais-diaspora

# Installer les dépendances PHP
cd api
composer install --no-dev --optimize-autoloader

# Générer la clé APP_KEY
php artisan key:generate

# Lancer les migrations
php artisan migrate --force

# Optionnel : seeders
php artisan db:seed

# Construire le frontend
cd ../frontend
npm install
npm run build

# Retourner à la racine
cd ..

# Lancer Docker Compose (sans les services DB/Redis car ils sont sur le VPS)
docker-compose up -d nginx api worker scheduler
```

## Étape 10 : Configurer Nginx avec SSL (Certbot)

```bash
# Installer Certbot
sudo dnf install -y certbot python3-certbot-nginx

# Obtenir le certificat (remplacez votre-domaine.com)
sudo certbot --nginx -d votre-domaine.com

# Auto-renewal est configuré automatiquement
```

## Étape 11 : Configurer le pare-feu (Oracle Cloud)

1. Allez dans Oracle Cloud Console
2. Compute → Instances → relais-diaspora
3. Virtual Cloud Network → Security Lists
4. Ajoutez les règles :
   - Ingress : TCP 80 (HTTP) - 0.0.0.0/0
   - Ingress : TCP 443 (HTTPS) - 0.0.0.0/0
   - Ingress : TCP 22 (SSH) - Votre IP ou 0.0.0.0/0

## Alternative : Utiliser Coolify (Plus simple)

Coolify est une alternative open-source à Vercel/Netlify qui peut être hébergée sur Oracle Cloud.

### 1. Installer Coolify sur le VPS

```bash
# Installer Coolify
curl -fsSL https://cdn.coollabs.io/coolify/install.sh | bash
```

### 2. Accéder à Coolify

- URL : http://IP_PUBLIQUE:8000
- Premier setup : créer un compte admin

### 3. Déployer depuis GitHub

1. Connectez votre compte GitHub dans Coolify
2. Importez le repository `justinadukpo92-boop/relais-diaspora`
3. Coolify détectera le `docker-compose.yml`
4. Configurez les variables d'environnement
5. Cliquez "Deploy"

Coolify gérera automatiquement :
- SSL (Let's Encrypt)
- Build et déploiement
- Logs
- Redéploiement automatique sur push

## Monitoring

### Sur le VPS

```bash
# Voir les logs Docker
docker-compose logs -f

# Logs spécifiques
docker-compose logs -f api
docker-compose logs -f nginx

# Vérifier les ressources
htop
df -h
```

### Oracle Cloud Console

- Compute → Instances → relais-diaspora
- Metrics : CPU, RAM, réseau
- Logs : Console de l'instance

## Domaine personnalisé

1. Achetez un domaine (Namecheap, Gandi, etc.)
2. Configurez les DNS :
   - Type A → IP publique du VPS
3. Configurez SSL avec Certbot

## Backup

### Base de données

```bash
# Backup manuel
sudo -u postgres pg_dump relais_diaspora > backup.sql

# Automatiser avec cron
0 2 * * * sudo -u postgres pg_dump relais_diaspora > /backups/relais_$(date +\%Y\%m\%d).sql
```

### Block Volume

Oracle Cloud permet de créer des snapshots du Block Volume.

## Mise à jour

```bash
cd /var/www/relais-diaspora
git pull origin main

# API
cd api
composer install --no-dev --optimize-autoloader
php artisan migrate --force

# Frontend
cd ../frontend
npm install
npm run build

# Redémarrer
cd ..
docker-compose restart
```

## Limites Oracle Cloud Always Free

- 2 instances ARM (24GB RAM, 4 OCPU)
- 200GB Block Volume
- 10TB/mois bande passante sortante
- Sans limitation de temps
- Renouvellement automatique (toujours gratuit)

## Support

- Documentation Oracle Cloud : https://docs.oracle.com/en-us/iaas/
- Forum Oracle Cloud : https://community.oracle.com/tech/developers/
