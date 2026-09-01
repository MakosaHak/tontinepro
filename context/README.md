# Contexte de développement — TontinePro

> **Objectif de ce dossier :** conserver la mémoire du projet pour reprendre le développement sur un autre ordinateur, téléphone ou éditeur (Cursor, VS Code, etc.).  
> **À lire en premier** par toute personne (ou assistant IA) qui reprend le projet.

**Dernière mise à jour :** 7 août 2026  
**Phase actuelle :** Prototype frontend — revue UI/UX avant connexion base de données

---

## Résumé en une phrase

Application PWA React (**TontinePro**) pour gérer des tontines africaines, avec données mockées en Zustand, authentification simulée, et un **bouton Mode démo** pour tester sans login.

---

## Où en est le projet ?

### ✅ Fait (fonctionnel côté frontend)

- [x] Scaffold React + Vite + Tailwind v4 (origine Figma Make)
- [x] 9 pages complètes avec UI mobile-first
- [x] Routing protégé (auth requise sauf `/auth`)
- [x] Store Zustand avec 2 tontines mockées, utilisateur, notifications
- [x] Flux auth simulé (login → OTP → dashboard)
- [x] **Bouton « Mode démo »** sur `/auth` — bypass auth pour tests
- [x] PWA : manifest + service worker
- [x] Cotisation simulée avec ajout de transaction en mémoire
- [x] README.md racine pour GitHub
- [x] Ce fichier de contexte

### ❌ Pas encore fait

- [ ] Base de données (PostgreSQL, Supabase, Firebase, etc.)
- [ ] API backend / endpoints REST
- [ ] Authentification réelle (OTP SMS, tokens)
- [ ] Intégration paiements (Orange Money, Wave, MTN, Moov)
- [ ] Persistance des données (localStorage, IndexedDB, sync)
- [ ] Création réelle de tontines
- [ ] Déploiement production
- [ ] Tests automatisés
- [ ] Dépôt GitHub initialisé (à faire par l'utilisateur)

---

## Historique des sessions

### Session 1 — 6 août 2026

**Demandes utilisateur :**
1. Analyser l'application dans son ensemble
2. Lancer / exécuter l'app (Run / preview)
3. Ajouter un bouton démo pour bypasser l'authentification

**Actions réalisées :**

| Action | Détail |
|--------|--------|
| Analyse complète | Exploration de toutes les pages, routes, store, PWA |
| Installation deps | `npm install` — problèmes rencontrés (voir ci-dessous) |
| Fix `lucide-react` | Version `^1.28.0` inexistante → corrigée en `^1.27.0` dans `package.json` |
| Fix SSL npm | Erreurs `UNABLE_TO_VERIFY_LEAF_SIGNATURE` sur Windows → install avec `--strict-ssl=false` |
| Serveur dev | `npm run dev` → http://localhost:8443/ |
| Bouton Mode démo | Ajouté dans `src/pages/Auth.tsx` (coin bas droit, fixe) |
| Export `mockUser` | `mockUser` exporté depuis `src/store/appStore.ts` pour réutilisation |

**Fichiers modifiés :**
- `package.json` — version lucide-react
- `src/store/appStore.ts` — `mockUser` exporté (était `const`, maintenant `export const`)
- `src/pages/Auth.tsx` — `handleDemo()`, bouton « Mode démo », import `mockUser` + icône `Zap`

### Session 2 — 7 août 2026

**Demandes utilisateur :**
1. Créer `README.md` à la racine (documentation GitHub)
2. Créer dossier `context/` avec ce fichier pour garder la mémoire du projet

**Actions réalisées :**
- Rédaction `README.md` (doc projet complète)
- Rédaction `context/README.md` (ce fichier)

---

## Décisions techniques prises

| Sujet | Décision | Raison |
|-------|----------|--------|
| État global | Zustand | Déjà en place, simple, pas de boilerplate |
| Données | Mock en mémoire | Permet de tester l'UI avant le backend |
| Mode démo | Bouton fixe sur `/auth` | Accès rapide pour revue UI sans OTP |
| Port dev | 8443 | Config Vite / Figma Make |
| Gestionnaire paquets | npm (fallback) | pnpm prévu dans `.mise.toml` mais non dispo sur la machine Windows testée |

---

## Fichiers clés à connaître

| Fichier | Rôle |
|---------|------|
| `src/store/appStore.ts` | **Cœur des données** — types, mocks, actions CRUD |
| `src/App.tsx` | Routes + garde d'authentification |
| `src/pages/Auth.tsx` | Login + **Mode démo** |
| `src/pages/Dashboard.tsx` | Page d'accueil après connexion |
| `src/components/BottomNav.tsx` | Nav : Accueil, Alertes, Profil, FAB Nouveau |
| `src/index.css` | Thème Tailwind v4, couleurs brand, polices |
| `public/manifest.json` | Config PWA |
| `public/sw.js` | Service worker |
| `vite.config.ts` | Config Vite + plugins Figma Make |

---

## Données mockées (référence rapide)

### Utilisateur (`mockUser`)
- **Nom :** Aminata Diallo
- **Téléphone :** +221 77 123 45 67
- **Email :** aminata@example.com
- **ID :** `u1`

### Tontine 1 — `t1`
- **Nom :** Tontine Famille Diallo 👨‍👩‍👧‍👦
- **Montant :** 25 000 F / mois
- **Membres :** 8
- **Rôle utilisateur :** admin

### Tontine 2 — `t2`
- **Nom :** Tontine Quartier Médina 🏘️
- **Montant :** 10 000 F / semaine
- **Membres :** 5
- **Rôle utilisateur :** member

---

## Problèmes connus et solutions

### npm install très lent ou en échec (Windows)

**Symptôme :** `UNABLE_TO_VERIFY_LEAF_SIGNATURE`  
**Solution :**
```bash
npm install --strict-ssl=false
```

### lucide-react version introuvable

**Symptôme :** `No matching version found for lucide-react@^1.28.0`  
**Solution :** Utiliser `^1.27.0` (déjà corrigé dans `package.json`)

### pnpm non disponible

Le projet a un `pnpm-lock.yaml` et `.mise.toml` avec pnpm 10.34.3, mais sur Windows testé seul npm a fonctionné. Les deux sont compatibles.

### Données perdues au refresh

Normal : Zustand n'a pas de persistance. À implémenter avec `zustand/middleware` + `localStorage` ou via backend.

---

## Comment reprendre sur un autre ordinateur

1. Cloner / copier le projet (GitHub ou clé USB)
2. Lire ce fichier (`context/README.md`) et le `README.md` racine
3. Installer Node.js 22+
4. `npm install` (ou `npm install --strict-ssl=false` si SSL)
5. `npm run dev`
6. Ouvrir http://localhost:8443/auth
7. Cliquer **Mode démo** pour explorer l'app

---

## Instructions pour l'assistant IA (Cursor / autre)

Si tu reprends ce projet, voici le contexte essentiel :

1. **Ne pas recréer from scratch** — le frontend est déjà complet en UI
2. **Prochaine grande étape** : connecter une base de données et une vraie auth
3. **Le bouton Mode démo** est intentionnel pour le dev — le retirer ou le garder derrière `import.meta.env.DEV` en production
4. **Toutes les données** sont dans `appStore.ts` — c'est le fichier à remplacer/adapter quand le backend arrivera
5. **Style** : Tailwind v4 inline dans JSX, pas de fichier `tailwind.config.js`
6. **Langue UI** : français (Sénégal / Afrique de l'Ouest — F CFA, Wave, Orange Money)
7. **L'utilisateur** veut d'abord corriger/revoir l'UI avant de brancher la DB
8. **Commits Git** : ne pas committer sans demande explicite de l'utilisateur

### Prompt suggéré pour reprendre

> « Lis `context/README.md` et `README.md`. Je suis sur TontinePro, phase prototype frontend. Je veux [ta tâche]. Les données sont mockées dans appStore.ts. »

---

## Prochaines tâches suggérées (priorité)

1. **Revue UI** — parcourir toutes les pages via Mode démo, noter corrections
2. **Initialiser GitHub** — `git init`, premier commit, push
3. **Choisir backend** — Supabase, Firebase, ou API custom
4. **Schéma DB** — users, tontines, members, tours, transactions, notifications
5. **Remplacer mocks** — appels API à la place des données dans `appStore.ts`
6. **Persistance auth** — JWT, refresh token, ou session Supabase
7. **Retirer/conditionner Mode démo** en production

---

## Contact / notes utilisateur

- Projet créé initialement via **Figma Make** (scaffold `figma-make-app`)
- Nom affiché dans l'app : **TontinePro**
- Objectif : application de gestion de tontines pour l'Afrique de l'Ouest
- L'utilisateur prévoit d'exporter vers un autre éditeur / appareil — ce fichier sert de pont de continuité

---

*Mettre à jour ce fichier à chaque session importante de développement.*
