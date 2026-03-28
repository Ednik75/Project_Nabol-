# OptiView — Application intelligente de vente de verres correcteurs

Application web complète permettant l'essai virtuel de montures de lunettes par IA,
le scan d'ordonnances (OCR), la gestion d'assurance et le paiement en ligne.

---

## Prérequis à installer (Windows)

### 1. Node.js (v18 ou supérieur)
- Télécharger sur : https://nodejs.org/en/download
- Choisir **Windows Installer (.msi) — LTS**
- Installer avec les options par défaut
- Vérifier l'installation :
  ```cmd
  node --version
  npm --version
  ```

### 2. PostgreSQL 16
- Télécharger sur : https://www.postgresql.org/download/windows/
- Choisir **Windows x86-64**
- Durant l'installation :
  - Retenir le **mot de passe superutilisateur** (postgres) que vous définissez
  - Port par défaut : **5432** (ne pas changer)
  - Cocher **pgAdmin 4** et **Command Line Tools**
- Ajouter PostgreSQL au PATH (si pas fait automatiquement) :
  ```
  C:\Program Files\PostgreSQL\16\bin
  ```

### 3. Git
- Télécharger sur : https://git-scm.com/download/win
- Installer avec les options par défaut

---

## Installation du projet

### Étape 1 — Cloner le dépôt

Ouvrir **Git Bash** ou **PowerShell** et exécuter :

```bash
git clone <URL_DU_REPO> optiview
cd optiview
```

---

### Étape 2 — Créer la base de données

Ouvrir **SQL Shell (psql)** (installé avec PostgreSQL) ou **pgAdmin 4**.

#### Via SQL Shell (psql)
Au démarrage, appuyer sur Entrée pour toutes les questions sauf le mot de passe (entrer celui défini à l'installation) :

```sql
CREATE USER optiview WITH PASSWORD 'optiview_secret' CREATEDB;
CREATE DATABASE optiview OWNER optiview;
GRANT ALL ON SCHEMA public TO optiview;
\q
```

#### Via pgAdmin 4 (interface graphique)
1. Ouvrir pgAdmin 4
2. Clic droit sur **Login/Group Roles** → **Create → Login/Group Role**
   - Name : `optiview`
   - Password : `optiview_secret`
   - Cocher : Can login, Create databases
3. Clic droit sur **Databases** → **Create → Database**
   - Name : `optiview`
   - Owner : `optiview`

---

### Étape 3 — Configurer et démarrer le Backend

Ouvrir un terminal dans le dossier du projet :

```cmd
cd backend
```

Créer le fichier de configuration :

```cmd
copy .env.example .env
```

Ouvrir `.env` avec le Bloc-notes ou VS Code et vérifier ces valeurs :

```env
DATABASE_URL="postgresql://optiview:optiview_secret@localhost:5432/optiview"
JWT_SECRET="optiview-jwt-secret-key-change-en-production"
JWT_EXPIRES_IN="7d"
PORT=5000
NODE_ENV=development
UPLOAD_DIR="uploads"
MAX_FILE_SIZE=10485760
FRONTEND_URL="http://localhost:3000"
```

Installer les dépendances et initialiser la base :

```cmd
npm install
npx prisma migrate dev --name init
npm run db:seed
```

Démarrer le serveur backend :

```cmd
npm run dev
```

> Le backend tourne sur **http://localhost:5000**
> Laisser ce terminal ouvert.

---

### Étape 4 — Configurer et démarrer le Frontend

Ouvrir un **nouveau terminal** dans le dossier du projet :

```cmd
cd frontend
copy .env.example .env
npm install
npm run dev
```

> Le frontend tourne sur **http://localhost:3000**
> Laisser ce terminal ouvert.

---

## Démarrage quotidien (après installation)

> Une fois l'installation faite, **une seule commande** suffit pour tout lancer :

### Linux / Antigravity
```bash
cd /chemin/vers/optiview
./start.sh
```

### Windows
```cmd
cd C:\chemin\vers\optiview
start.bat
```

Le script `start.sh` / `start.bat` :
- Arrête automatiquement les anciens processus
- Libère les ports 5000 et 3000
- Démarre le backend et le frontend en une fois
- Un seul **Ctrl+C** arrête tout

---

## Accéder à l'application

Ouvrir le navigateur et aller sur : **http://localhost:3000**

### Comptes de test disponibles

| Rôle       | Email                     | Mot de passe     | Accès                          |
|------------|---------------------------|------------------|--------------------------------|
| Client     | client@optiview.com       | Client@1234      | http://localhost:3000/catalogue |
| Opticien   | opticien@optiview.com     | Opticien@1234    | http://localhost:3000/opticien  |
| Admin      | admin@optiview.com        | Admin@1234       | http://localhost:3000/admin     |

---

## Fonctionnalités disponibles

### Client
- Inscription / Connexion
- Catalogue de montures avec filtres (catégorie, forme, couleur, prix, opticien)
- **Essai virtuel** par webcam avec détection faciale (nécessite une caméra)
- Scan d'ordonnance (upload image → extraction automatique OCR)
- Saisie et gestion des assurances
- Passage de commande avec calcul automatique du remboursement
- **Paiement** par carte bancaire ou Orange Money
- Suivi des commandes en temps réel

### Opticien
- Gestion du catalogue de montures (ajout, modification, suppression)
- Réception et gestion des commandes
- Consultation des ordonnances clients
- Mise à jour du statut des commandes (validation → expédition → livraison)
- Notification automatique des clients

### Administrateur
- Tableau de bord avec statistiques globales
- Gestion des utilisateurs (activation / désactivation)
- Vérification des opticiens (validation des nouveaux comptes)
- Gestion des assurances partenaires

---

## Structure du projet

```
optiview/
├── backend/                  # API REST Node.js + Express + TypeScript
│   ├── src/
│   │   ├── controllers/      # Logique métier
│   │   ├── services/         # Services (OCR, paiement, notifications)
│   │   │   └── paiement/
│   │   │       ├── carte.service.ts         # Simulation → brancher Stripe
│   │   │       └── orange-money.service.ts  # Simulation → brancher API Orange
│   │   ├── middleware/        # Auth JWT, rôles, upload
│   │   └── routes/            # Routes REST
│   └── prisma/
│       ├── schema.prisma      # Modèles de données
│       └── seed.ts            # Données initiales
│
├── frontend/                 # Application React + TypeScript + Vite
│   └── src/
│       ├── pages/
│       │   ├── client/       # Catalogue, essai virtuel, commandes
│       │   ├── opticien/     # Dashboard opticien
│       │   └── admin/        # Panel administration
│       └── components/
│           └── PaymentModal  # Modal de paiement (carte / Orange Money)
│
└── docker-compose.yml        # Déploiement Docker (optionnel)
```

---

## API — Endpoints principaux

| Méthode | Route                          | Description                    |
|---------|--------------------------------|--------------------------------|
| POST    | /api/auth/register             | Inscription                    |
| POST    | /api/auth/login                | Connexion                      |
| GET     | /api/montures                  | Liste des montures (public)    |
| GET     | /api/montures/opticiens/liste  | Liste des opticiens (public)   |
| POST    | /api/commandes                 | Créer une commande             |
| POST    | /api/paiements/initier         | Initier un paiement            |
| POST    | /api/ordonnances/upload        | Scanner une ordonnance         |
| GET     | /api/admin/stats               | Statistiques (admin)           |

---

## Démarrage rapide avec Docker (optionnel)

Si Docker Desktop est installé sur Windows :

```cmd
copy .env.example .env
docker-compose up -d
```

> L'application sera disponible sur **http://localhost:3000**

---

## Intégration des paiements en production

### Stripe (carte bancaire)
1. Créer un compte sur https://stripe.com
2. Récupérer la clé secrète dans le dashboard
3. Ajouter dans `backend/.env` :
   ```
   STRIPE_SECRET_KEY=sk_live_...
   ```
4. Dans `backend/src/services/paiement/carte.service.ts`,
   décommenter le bloc **TODO Stripe** et supprimer la simulation

### Orange Money
1. S'inscrire sur https://developer.orange.com
2. Créer une application et obtenir les identifiants
3. Ajouter dans `backend/.env` :
   ```
   ORANGE_MONEY_CLIENT_ID=...
   ORANGE_MONEY_CLIENT_SECRET=...
   ORANGE_MONEY_MERCHANT_KEY=...
   ORANGE_MONEY_CURRENCY=XOF
   ```
4. Dans `backend/src/services/paiement/orange-money.service.ts`,
   décommenter le bloc **TODO Orange Money** et supprimer la simulation

---

## Technologies utilisées

| Composant   | Technologie                              |
|-------------|------------------------------------------|
| Frontend    | React 18, TypeScript, Vite, TailwindCSS  |
| Backend     | Node.js, Express, TypeScript             |
| Base de données | PostgreSQL 16, Prisma ORM            |
| IA - Visage | MediaPipe (canvas WebGL)                 |
| IA - OCR    | Tesseract.js                             |
| Auth        | JWT (JSON Web Tokens)                    |
| Paiement    | Simulation → Stripe / Orange Money       |

---

## Problèmes fréquents sur Windows

**Erreur `prisma migrate` — permission denied**
```cmd
psql -U postgres -d optiview -c "GRANT ALL ON ALL TABLES IN SCHEMA public TO optiview;"
```

**Erreur `EADDRINUSE: port 5000 already in use`**
```cmd
netstat -ano | findstr :5000
taskkill /PID <le-pid-affiché> /F
```

**Erreur `EADDRINUSE: port 3000 already in use`**
```cmd
netstat -ano | findstr :3000
taskkill /PID <le-pid-affiché> /F
```

**La caméra ne fonctionne pas pour l'essai virtuel**
- Vérifier que le navigateur a bien la permission d'accéder à la caméra
- Utiliser Chrome ou Edge (meilleure compatibilité WebRTC)
- Le site doit être servi en HTTPS en production (requis pour getUserMedia)

---

*Projet académique — Dr. Nabollé — 2026*
