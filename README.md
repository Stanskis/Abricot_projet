# Abricot.co

SaaS de gestion de projet collaboratif avec **génération automatique de tâches par IA** (pipeline RAG).

Les utilisateurs créent des projets, invitent des contributeurs, organisent leurs tâches (statuts, échéances, assignations, commentaires) et peuvent décrire un besoin en langage libre pour que l'IA propose une liste de tâches pertinentes, en tenant compte des tâches déjà présentes dans le projet.

## Sommaire

- [Fonctionnalités](#fonctionnalités)
- [Stack technique](#stack-technique)
- [Architecture](#architecture)
- [Démarrage rapide](#démarrage-rapide)
- [Variables d'environnement](#variables-denvironnement)
- [Génération de tâches par IA (RAG)](#génération-de-tâches-par-ia-rag)
- [Rôles et permissions](#rôles-et-permissions)
- [API](#api)
- [Scripts](#scripts)
- [Accessibilité et responsive](#accessibilité-et-responsive)
- [Justification des librairies](#justification-des-librairies)
- [Limites connues et pistes d'amélioration](#limites-connues-et-pistes-damélioration)

## Fonctionnalités

**Authentification et profil**
- Inscription et connexion par e-mail et mot de passe.
- Modification du nom, de l'adresse e-mail et du mot de passe.

**Projets**
- Création d'un projet (nom, description, contributeurs) : le créateur en devient l'administrateur.
- Vue d'ensemble des projets dont on est propriétaire ou contributeur.
- Modification et suppression du projet, ajout et retrait de contributeurs (administrateur).

**Tâches**
- Création de tâches : titre, description, date d'échéance, statut.
- Assignation à un ou plusieurs utilisateurs.
- Suivi du statut (À faire, En cours, Terminée).
- Commentaires pour collaborer.

**Génération de tâches par IA**
- Saisie d'un prompt libre dans un projet.
- Analyse par un LLM enrichi des tâches similaires déjà existantes (RAG).
- Affichage de la liste générée : l'utilisateur peut modifier, ajouter ou supprimer des tâches avant de les intégrer.
- Association automatique des tâches validées au projet en cours.

**Tableau de bord**
- Liste des tâches assignées à l'utilisateur, les plus urgentes d'abord.
- Vue kanban des tâches du mois par statut.
- Liste des projets où l'utilisateur a des tâches assignées, les plus urgents d'abord.
- Vue liste détaillée de toutes les tâches d'un projet.

## Stack technique

| Couche | Technologies |
| --- | --- |
| Frontend | Next.js 16, React 19, TypeScript, Tailwind CSS 4, React Hook Form |
| Backend | Node.js, Express, TypeScript |
| Base de données | SQLite, Prisma ORM |
| Authentification | JWT (cookies), bcrypt |
| LLM | Mistral (`mistral-small-latest`) via le Vercel AI SDK |
| RAG | LlamaIndex.TS (`VectorStoreIndex`) + embeddings Mistral |
| Validation | Zod |
| Documentation API | Swagger (swagger-jsdoc, swagger-ui-express) |

## Architecture

```
.
├── backend/              # API REST Express + Prisma
│   ├── prisma/           # schéma de la base (SQLite)
│   ├── scripts/seed.ts   # données de démonstration
│   └── src/
│       ├── controllers/  # logique des routes (dont aiTaskController)
│       ├── routes/       # auth, projets, dashboard
│       ├── middleware/   # authentification JWT
│       ├── lib/          # prisma, llamaindex, prompt, aiTaskGeneration
│       ├── utils/        # permissions, taskResolution (RAG), réponses
│       └── index.ts
└── frontend/             # application Next.js
```

> Adapter l'arborescence si les deux projets sont dans des dépôts séparés.

Flux de l'IA :

```
Prompt utilisateur
   → [Retrieval]     tâches similaires du projet (embeddings + similarité cosinus)
   → [Augmentation]  prompt système : tâches existantes, membres, date du jour, règles métier
   → [Génération]    Mistral → sortie structurée (schéma Zod)
   → validation + résolution des assignés côté serveur
   → prévisualisation côté frontend → validation par l'utilisateur → création des tâches
```

## Démarrage rapide

### Prérequis

- Node.js 20.9 ou supérieur
- Une clé API [Mistral](https://console.mistral.ai/)

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env        # renseigner les variables (voir ci-dessous)
npm run db:generate
npm run db:migrate
npm run seed                # optionnel : données de démonstration
npm run dev                 # http://localhost:8000
```

### 2. Frontend

```bash
cd frontend
npm install
cp .env.example .env.local  # indiquer l'URL de l'API
npm run dev                 # http://localhost:3000
```

### Adresses utiles

| Service | URL |
| --- | --- |
| Application | http://localhost:3000 |
| API | http://localhost:8000 |
| Documentation Swagger | http://localhost:8000/api-docs |
| Santé de l'API | http://localhost:8000/health |

## Variables d'environnement

**Backend (`backend/.env`)**

| Variable | Description |
| --- | --- |
| `DATABASE_URL` | Chemin de la base SQLite, ex. `file:./dev.db` |
| `MISTRAL_API_KEY` | Clé API Mistral, utilisée côté serveur uniquement, jamais exposée au navigateur |
| `JWT_SECRET` | Secret de signature des tokens _(adapter au nom utilisé dans le code)_ |
| `PORT` | Port de l'API _(optionnel, 8000 par défaut)_ |
| `NODE_ENV` | `development` ou `production` |

**Frontend (`frontend/.env.local`)**

| Variable | Description |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | URL de l'API, ex. `http://localhost:8000` _(adapter au nom utilisé dans le code)_ |

> Ne jamais committer les fichiers `.env`. En production, remplacer l'origine CORS autorisée (`https://votre-domaine.com`) dans `backend/src/index.ts`.

## Génération de tâches par IA (RAG)

Le contrôleur `aiTaskController.ts` suit les trois étapes d'un RAG.

1. **Retrieval** (`utils/taskResolution.ts`) : les tâches du projet sont transformées en documents LlamaIndex, vectorisées via l'API d'embeddings Mistral et indexées (`VectorStoreIndex`). Le message de l'utilisateur est vectorisé à son tour et comparé aux tâches par similarité cosinus ; les 8 plus proches sont retenues.
2. **Augmentation** (`lib/prompt.ts`) : les tâches similaires, les membres assignables et la date du jour sont injectés dans le prompt système, avec les règles métier (échéance obligatoire, détection de doublons, format de sortie strict).
3. **Génération** (`lib/aiTaskGeneration.ts`) : appel à Mistral via le Vercel AI SDK (`generateText` + `Output.object`) avec un schéma Zod.

Garde-fous côté serveur, sans faire confiance à l'IA :

- la réponse est revalidée (`isValidAiResponse`) ;
- les noms d'assignés proposés par le modèle sont résolus en vrais identifiants, en appliquant les permissions ;
- les entrées sont assainies et l'historique de conversation est limité aux 8 derniers messages ;
- la clé API reste sur le serveur.

Les tâches générées ne sont **pas enregistrées automatiquement** : elles sont renvoyées pour prévisualisation et modification.

| Cas d'erreur | Comportement |
| --- | --- |
| Non authentifié / sans droit de création | 401 / 403 |
| Réponse du modèle non exploitable | 200 avec un message invitant à reformuler, `tasks: null` |
| Erreur du fournisseur (quota, 5xx) | 502 `AI_SERVICE_ERROR` |
| Timeout de génération (15 s) | 504 `AI_TIMEOUT` |

## Rôles et permissions

Tous les utilisateurs ont le même rôle global ; leurs droits dépendent du projet.

| Action | Administrateur | Contributeur | Non-membre |
| --- | :-: | :-: | :-: |
| Accéder au projet | ✅ | ✅ | ❌ |
| Créer / supprimer des tâches | ✅ | ✅ | ❌ |
| Modifier / supprimer le projet | ✅ | ❌ | ❌ |
| Gérer les contributeurs | ✅ | ❌ | ❌ |
| Assigner une tâche à un autre membre via l'IA | ✅ | ❌ (soi-même uniquement) | ❌ |

## API

Documentation complète et testable : `/api-docs`. Aperçu des routes :

| Ressource | Routes |
| --- | --- |
| Authentification | `POST /auth/register`, `POST /auth/login`, `GET /auth/profile`, `PUT /auth/profile`, `PUT /auth/password` |
| Projets | `POST /projects`, `GET /projects`, `GET /projects/:id`, `PUT /projects/:id`, `DELETE /projects/:id` |
| Contributeurs | `POST /projects/:id/contributors`, `DELETE /projects/:id/contributors/:userId` |
| Tâches | `POST /projects/:id/tasks`, `GET /projects/:id/tasks`, `GET\|PUT\|DELETE /projects/:id/tasks/:taskId` |
| Commentaires | `POST\|GET /projects/:id/tasks/:taskId/comments`, `GET\|PUT\|DELETE …/comments/:commentId` |
| Tableau de bord | routes sous `/dashboard` |
| Utilisateurs | `GET /users/search` |
| IA | génération de tâches par projet (route exacte dans Swagger) |

Toutes les routes, hors inscription, connexion et `/health`, nécessitent d'être authentifié.

## Scripts

**Backend**

| Commande | Rôle |
| --- | --- |
| `npm run dev` | Serveur de développement (nodemon) |
| `npm run build` / `npm start` | Compilation TypeScript / lancement de la version compilée |
| `npm run db:generate` | Génère le client Prisma |
| `npm run db:push` | Synchronise le schéma avec la base |
| `npm run db:migrate` | Crée et applique une migration |
| `npm run db:studio` | Ouvre Prisma Studio |
| `npm run seed` | Peuple la base avec des données de test |

**Frontend**

| Commande | Rôle |
| --- | --- |
| `npm run dev` | Serveur de développement Next.js |
| `npm run build` / `npm start` | Build de production / lancement |
| `npm run lint` | Analyse ESLint |

## Accessibilité et responsive

- L'interface est conçue pour respecter les principes **WCAG 2.1 niveau AA** (libellés de champs, navigation au clavier, contrastes, attributs ARIA, messages d'erreur explicites).
- Interface **responsive** (mobile, tablette, ordinateur) construite avec les classes utilitaires de Tailwind CSS.

## Justification des librairies

**Frontend**

| Librairie | Justification |
| --- | --- |
| `next`, `react`, `react-dom` | Framework et bibliothèque d'interface imposés par le cahier des charges |
| `react-hook-form` | Gestion et validation des formulaires (connexion, projets, tâches, édition des tâches générées) avec peu de re-rendus |
| `tailwindcss`, `@tailwindcss/postcss` | Mise en page responsive par classes utilitaires, cohérence visuelle |
| `typescript` | Typage statique, moins d'erreurs et meilleure lisibilité |
| `eslint`, `eslint-config-next` | Qualité du code et règles d'accessibilité de base |

**Backend**

| Librairie | Justification |
| --- | --- |
| `express`, `cors`, `helmet`, `morgan`, `cookie-parser` | Serveur HTTP, CORS, en-têtes de sécurité, journalisation, lecture des cookies d'authentification |
| `@prisma/client`, `prisma` | ORM typé et migrations, compatible SQLite |
| `bcryptjs` | Hachage des mots de passe |
| `jsonwebtoken` | Authentification par JWT |
| `dotenv` | Chargement des variables d'environnement |
| `zod` | Schéma de la sortie structurée du LLM |
| `ai`, `@ai-sdk/mistral` | Vercel AI SDK : appel du LLM Mistral avec sortie structurée typée |
| `llamaindex`, `@llamaindex/mistral` | Framework RAG imposé (LlamaIndex.TS) et embeddings Mistral |
| `swagger-jsdoc`, `swagger-ui-express` | Documentation interactive de l'API |
| `typescript`, `ts-node`, `nodemon`, `@types/*` | Compilation, exécution et rechargement en développement |

## Limites connues et pistes d'amélioration

- **Index vectoriel en mémoire** : reconstruit à chaque requête IA (200 tâches maximum re-vectorisées). Piste : persister les embeddings via un `VectorStore` LlamaIndex et ne recalculer que les tâches modifiées.
- **Pas de seuil de similarité** : les 8 tâches les plus proches sont toujours retournées. Piste : filtrer par score minimum.
- **Timeout** : le délai de 15 s ne couvre que la génération, pas la vectorisation.
- **Périmètre de l'indexation** : seules les 200 tâches les plus récentes, hors commentaires.
- **Base SQLite** : adaptée au développement et aux petits volumes ; migrer vers PostgreSQL pour une mise en production.
- **Tests automatisés** : non implémentés à ce jour.
