# TontinePro — PWA de gestion de tontines

**TontinePro** est une application web progressive (PWA) mobile-first pour gérer des **tontines** (épargne solidaire rotative). Elle permet de suivre les cotisations, les membres, le calendrier des tours et les rapports financiers d'une ou plusieurs tontines.

> **État actuel :** prototype frontend fonctionnel avec **données mockées** en mémoire. Pas encore de base de données ni d'API backend.

---

## Fonctionnalités

| Module | Description |
|--------|-------------|
| **Authentification** | Connexion par téléphone ou email, flux OTP simulé, inscription |
| **Mode démo** | Bouton pour accéder à l'app sans authentification (données de test) |
| **Dashboard** | Vue d'ensemble : épargne totale, prochain bénéficiaire, liste des tontines |
| **Détail tontine** | Infos, progression des tours, accès aux sous-modules |
| **Membres** | Liste, recherche, statuts (à jour / en retard), gestion admin |
| **Cotiser** | Paiement simulé (Orange Money, Wave, MTN, Moov, carte, espèces) |
| **Tours** | Calendrier des bénéficiaires (effectué / en cours / à venir) |
| **Rapports** | Historique des transactions (cotisations, cagnottes, pénalités) |
| **Notifications** | Alertes (rappels, retards, gains, infos) |
| **Profil** | Compte utilisateur, 2FA (UI), déconnexion |
| **PWA** | Manifest, service worker, installation sur mobile |

---

## Stack technique

| Couche | Technologie |
|--------|-------------|
| UI | React 19 + TypeScript |
| Routing | React Router DOM 7 |
| État global | Zustand 5 |
| Styles | Tailwind CSS v4 (`@tailwindcss/vite`) |
| Icônes | Lucide React |
| Build | Vite 8 |
| Formatage | oxfmt |

---

## Structure du projet

```
PWA Tontine Management App/
├── public/
│   ├── manifest.json      # Manifest PWA
│   └── sw.js              # Service worker (cache + push)
├── src/
│   ├── main.tsx           # Point d'entrée React
│   ├── App.tsx            # Routes et protection auth
│   ├── index.css          # Tailwind + thème + polices
│   ├── components/
│   │   └── BottomNav.tsx  # Navigation bas de page
│   ├── pages/
│   │   ├── Auth.tsx       # Login / inscription / OTP / mode démo
│   │   ├── Dashboard.tsx
│   │   ├── TontineDetail.tsx
│   │   ├── Members.tsx
│   │   ├── Cotiser.tsx
│   │   ├── Tours.tsx
│   │   ├── Rapports.tsx
│   │   ├── Profil.tsx
│   │   └── Notifications.tsx
│   └── store/
│       └── appStore.ts    # État Zustand + données mockées
├── context/
│   └── README.md          # Historique et mémoire de développement
├── index.html
├── vite.config.ts
├── package.json
└── README.md              # Ce fichier
```

---

## Routes de l'application

| Route | Page | Accès |
|-------|------|-------|
| `/auth` | Authentification | Public |
| `/dashboard` | Accueil | Authentifié |
| `/tontine/:id` | Détail d'une tontine | Authentifié |
| `/tontine/:id/membres` | Membres | Authentifié |
| `/tontine/:id/cotiser` | Cotisation | Authentifié |
| `/tontine/:id/tours` | Calendrier des tours | Authentifié |
| `/tontine/:id/rapports` | Rapports / transactions | Authentifié |
| `/profil` | Profil utilisateur | Authentifié |
| `/notifications` | Notifications | Authentifié |

Les routes protégées redirigent vers `/auth` si l'utilisateur n'est pas connecté (`isAuthenticated` dans le store Zustand).

---

## Comment ça fonctionne

### Authentification

1. L'utilisateur arrive sur `/auth`.
2. Il peut se connecter (téléphone ou email) → écran OTP simulé → connexion.
3. Ou cliquer sur **Mode démo** (bouton fixe en bas à droite) pour entrer directement avec l'utilisateur mock **Aminata Diallo**.
4. `login()` met `isAuthenticated: true` et stocke l'utilisateur en mémoire.
5. `logout()` depuis le profil remet l'état à zéro.

### Données (mock)

Toutes les données vivent dans `src/store/appStore.ts` :

- **1 utilisateur mock** : Aminata Diallo (`mockUser`, exporté)
- **2 tontines mockées** :
  - *Tontine Famille Diallo* — mensuelle, 25 000 F, rôle admin
  - *Tontine Quartier Médina* — hebdomadaire, 10 000 F, rôle membre
- **4 notifications** mockées

Les actions disponibles côté store :
- `login` / `logout`
- `markNotificationRead`
- `addMember` / `removeMember`
- `addTransaction` (utilisé par la page Cotiser)

### PWA

- `public/manifest.json` : nom, icônes, thème, mode standalone
- `public/sw.js` : cache des assets statiques, support push basique
- Enregistrement du SW dans `index.html`

---

## Design

- **Mobile-first** : largeur max `max-w-md`, navigation bas de page
- **Couleurs** : vert `#1a5c3a`, or `#f5a623`, orange `#e8621a`, crème `#fdf8f3`
- **Polices** : Outfit (titres), Nunito (corps) — Google Fonts
- **Motif** : `.pattern-kente` pour les en-têtes

---

## Installation et lancement

### Prérequis

- Node.js 22+ (recommandé)
- npm ou pnpm

### Installation

```bash
npm install
```

> **Note Windows :** en cas d'erreur SSL (`UNABLE_TO_VERIFY_LEAF_SIGNATURE`) :
> ```bash
> npm install --strict-ssl=false
> ```

### Développement

```bash
npm run dev
```

L'app est disponible sur **http://localhost:8443/** (port configurable via `PORT`).

### Build production

```bash
npm run build
npm run preview
```

### Formatage

```bash
npm run format
```

---

## Tester l'application

1. Lancer `npm run dev`
2. Ouvrir http://localhost:8443/auth
3. Cliquer sur **Mode démo** (coin bas droit) pour accéder au dashboard sans OTP
4. Explorer les tontines, membres, cotisations, rapports, profil

---

## Limitations actuelles

- Pas de backend / base de données
- Authentification simulée (pas de vrai OTP, pas de JWT)
- Paiements simulés (pas d'intégration Orange Money, Wave, etc.)
- Données perdues au rechargement (Zustand en mémoire, pas de persistance)
- Boutons « Créer une tontine », partage, QR code : UI seulement
- Service worker basique (pas de sync offline avancée)

---

## Prochaines étapes prévues

1. Brancher une base de données (API REST ou Supabase/Firebase)
2. Authentification réelle (OTP SMS, JWT, sessions)
3. Intégration des moyens de paiement mobile money
4. Persistance locale (IndexedDB) ou sync cloud
5. Retirer ou conditionner le bouton **Mode démo** en production

---

## Contexte de développement

Pour l'historique détaillé des sessions, l'état d'avancement et les instructions pour reprendre le projet sur un autre ordinateur ou éditeur IA, voir :

**[`context/README.md`](./context/README.md)**

---

## Licence

Projet privé — à définir lors de la publication sur GitHub.
