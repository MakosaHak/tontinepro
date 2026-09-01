# RAPPORT D'AVANCEMENT DU PROJET

## TontinePro — Application PWA de gestion de tontines numériques

---

**Étudiant(e) :** [À compléter]  
**Directeur de mémoire :** [À compléter]  
**Institution :** [À compléter]  
**Date du rapport :** 14 août 2026  
**Version de l'application :** 1.0.0 (prototype fonctionnel)  
**URL de démonstration :** https://tontine-pro.netlify.app  

---

## SOMMAIRE

1. [Introduction générale](#1-introduction-générale)
2. [Contexte et problématique](#2-contexte-et-problématique)
3. [Objectifs du projet](#3-objectifs-du-projet)
4. [Architecture et choix techniques](#4-architecture-et-choix-techniques)
5. [Travaux réalisés](#5-travaux-réalisés)
6. [Déploiement et accessibilité](#6-déploiement-et-accessibilité)
7. [Limites actuelles du prototype](#7-limites-actuelles-du-prototype)
8. [Travaux restants à réaliser](#8-travaux-restants-à-réaliser)
9. [Planning prévisionnel](#9-planning-prévisionnel)
10. [Conclusion](#10-conclusion)

---

## 1. INTRODUCTION GÉNÉRALE

La **tontine** est un mécanisme d'épargne solidaire largement pratiqué en Afrique de l'Ouest, au Sénégal et dans la diaspora. Les participants cotisent régulièrement une somme fixe ; à tour de rôle, chaque membre reçoit la cagnotte collective. Malgré sa popularité, la gestion des tontines repose encore souvent sur des cahiers, des tableurs ou des messageries, ce qui engendre des erreurs, des retards de suivi et un manque de transparence.

**TontinePro** est une **Progressive Web Application (PWA)** conçue pour digitaliser cette pratique. L'application permet de gérer plusieurs tontines, suivre les cotisations, planifier les cycles de distribution, gérer les membres et consulter les rapports financiers — le tout depuis un smartphone, avec possibilité d'installation sur l'écran d'accueil comme une application native.

Ce rapport présente l'état d'avancement du projet à la date du **14 août 2026**, après la phase de conception de l'interface, le développement du prototype frontend et le **déploiement en ligne** sur Netlify.

---

## 2. CONTEXTE ET PROBLÉMATIQUE

### 2.1 Contexte

| Élément | Description |
|---------|-------------|
| **Pratique visée** | Tontines rotatives (épargne collective) |
| **Zone géographique cible** | Afrique de l'Ouest (Sénégal en priorité) |
| **Devise** | Franc CFA (F CFA) |
| **Moyens de paiement visés** | Orange Money, Wave, MTN MoMo, Moov Money |
| **Public cible** | Gestionnaires de tontines, membres participants, administrateurs |

### 2.2 Problèmes identifiés

| Problème | Impact |
|----------|--------|
| Suivi manuel des cotisations | Erreurs, oublis, conflits entre membres |
| Absence de calendrier centralisé | Confusion sur l'ordre des bénéficiaires |
| Manque de transparence financière | Méfiance, difficultés de recouvrement |
| Communication dispersée (WhatsApp, appels) | Perte d'informations, pas d'historique |
| Pas d'outil mobile adapté | Faible accessibilité sur smartphone |

### 2.3 Solution proposée

Une application web progressive (**PWA**) mobile-first, accessible via navigateur et installable sur téléphone, centralisant la gestion des tontines, des membres, des cycles de cotisation et des rapports.

---

## 3. OBJECTIFS DU PROJET

### 3.1 Objectif général

Concevoir et développer une application numérique permettant la gestion transparente et sécurisée des tontines.

### 3.2 Objectifs spécifiques

| N° | Objectif | Statut |
|----|----------|--------|
| O1 | Proposer une interface mobile intuitive et accessible | **Réalisé** (prototype) |
| O2 | Permettre la gestion multi-tontines (création, consultation) | **Réalisé** (données locales) |
| O3 | Gérer les membres et les cycles de cotisation | **Réalisé** (partiel) |
| O4 | Simuler le flux de paiement mobile money | **Réalisé** (simulation) |
| O5 | Déployer une version démontrable en ligne | **Réalisé** |
| O6 | Permettre l'installation PWA sur smartphone | **Réalisé** |
| O7 | Connecter une base de données persistante (Supabase) | **À faire** |
| O8 | Intégrer une authentification réelle (OTP) | **À faire** |
| O9 | Connecter les API de paiement réelles | **À faire** |

---

## 4. ARCHITECTURE ET CHOIX TECHNIQUES

### 4.1 Stack technologique

| Couche | Technologie | Version | Rôle |
|--------|-------------|---------|------|
| Interface | React | 19 | Composants UI |
| Langage | TypeScript | 5.7 | Typage statique |
| Routing | React Router DOM | 7 | Navigation SPA |
| État global | Zustand | 5 | Gestion des données |
| Styles | Tailwind CSS | 4 | Design responsive |
| Icônes | Lucide React | 1.27 | Iconographie uniforme |
| Build | Vite | 8 | Compilation et dev server |
| Hébergement | Netlify | — | Déploiement HTTPS |
| PWA | Service Worker + Manifest | — | Installation mobile |

### 4.2 Structure de l'application

| Dossier / Fichier | Rôle |
|-------------------|------|
| `src/pages/` | 10 pages (Auth, Dashboard, Tontines, etc.) |
| `src/components/` | Composants réutilisables (modales, navigation) |
| `src/store/appStore.ts` | État global et données mockées |
| `src/hooks/` | Hooks personnalisés (installation PWA) |
| `src/lib/` | Utilitaires (icônes, permissions tontine) |
| `public/` | Manifest PWA, service worker, icônes |
| `docs/` | Documentation du projet |

### 4.3 Pages et routes

| Route | Page | Description |
|-------|------|-------------|
| `/auth` | Authentification | Connexion, inscription, OTP, mode démo |
| `/dashboard` | Accueil | Vue d'ensemble, actions rapides |
| `/tontines` | Toutes les tontines | Liste complète avec recherche |
| `/tontine/:id` | Détail tontine | Stats, navigation modules |
| `/tontine/:id/membres` | Membres | Liste, ajout, suppression |
| `/tontine/:id/cotiser` | Cotisation | Paiement simulé |
| `/tontine/:id/tours` | Calendrier | Tours et cycles |
| `/tontine/:id/rapports` | Rapports | Transactions financières |
| `/notifications` | Alertes | Notifications utilisateur |
| `/profil` | Profil | Paramètres, installation PWA |

---

## 5. TRAVAUX RÉALISÉS

### 5.1 Synthèse globale

| Domaine | Avancement estimé |
|---------|-------------------|
| Conception UI/UX | **90 %** |
| Développement frontend | **85 %** |
| Logique métier (local) | **70 %** |
| Backend / Base de données | **0 %** |
| Paiements réels | **0 %** |
| Déploiement | **100 %** |
| PWA / Installation | **90 %** |
| **Global prototype** | **~65 %** |

### 5.2 Détail des fonctionnalités implémentées

#### A. Authentification et accès

| Fonctionnalité | Description | Statut |
|----------------|-------------|--------|
| Page de connexion | Téléphone ou email + mot de passe | UI complète |
| Flux OTP | Vérification en 6 chiffres | Simulé |
| Inscription | Formulaire d'inscription | UI complète |
| Mode démo | Accès direct sans authentification | Fonctionnel |
| Routes protégées | Redirection si non connecté | Fonctionnel |
| Déconnexion | Depuis le profil | Fonctionnel |

#### B. Tableau de bord et navigation

| Fonctionnalité | Description | Statut |
|----------------|-------------|--------|
| Dashboard | Épargne totale, prochain bénéficiaire | Fonctionnel |
| Actions rapides « Cotiser » | Sélection de la tontine cible | Fonctionnel |
| Actions rapides « Mon Tour » | Sélection de la tontine cible | Fonctionnel |
| Liste des tontines | Cartes avec progression | Fonctionnel |
| « Tout voir » | Page listant toutes les tontines | Fonctionnel |
| Navigation bas de page | Accueil, Alertes, Profil, Nouveau | Fonctionnel |

#### C. Gestion des tontines

| Fonctionnalité | Description | Statut |
|----------------|-------------|--------|
| Créer une tontine | Formulaire complet (nom, mise, fréquence, icône, couleur) | Fonctionnel |
| Détail tontine | Stats, bénéficiaire actuel, modules | Fonctionnel |
| Rôles admin / membre | Permissions différenciées | Fonctionnel |
| Données mockées | 2 tontines de démonstration | Fonctionnel |

#### D. Gestion des membres

| Fonctionnalité | Description | Statut |
|----------------|-------------|--------|
| Liste des membres | Recherche, statuts (à jour, en retard) | Fonctionnel |
| Ajouter un membre | Formulaire nom + téléphone | Fonctionnel |
| Supprimer un membre | Réservé admin | Fonctionnel |
| Badges rôle | Administrateur / Membre | Fonctionnel |

#### E. Cycles de cotisation et tours

| Fonctionnalité | Description | Statut |
|----------------|-------------|--------|
| Calendrier des tours | Timeline effectué / en cours / à venir | Fonctionnel |
| Ajouter un cycle | Formulaire admin (bénéficiaire, date, mise) | Fonctionnel |
| Démarrer immédiatement | Clôture cycle en cours | Fonctionnel |
| Planifier un cycle | Statut « à venir » | Fonctionnel |
| Tirage au sort | Bouton admin | Simulé (UI) |

#### F. Cotisations et rapports

| Fonctionnalité | Description | Statut |
|----------------|-------------|--------|
| Paiement cotisation | Choix moyen (Orange, Wave, MTN, Moov, carte, espèces) | Simulé |
| Détail pénalités | Affichage si membre en retard | Fonctionnel |
| Confirmation paiement | Écran succès + référence | Simulé |
| Rapports financiers | Cotisations, cagnottes, pénalités | Fonctionnel |
| Filtres transactions | Par type | Fonctionnel |
| Export PDF / Excel | Boutons présents | Non fonctionnel |

#### G. Notifications et profil

| Fonctionnalité | Description | Statut |
|----------------|-------------|--------|
| Liste notifications | Rappels, retards, gains, infos | Fonctionnel |
| Marquer comme lu | Au clic | Fonctionnel |
| Profil utilisateur | Infos, stats, paramètres | UI complète |
| 2FA toggle | Interface | UI seule |
| Installation PWA | Bouton « Télécharger l'application » | Fonctionnel |
| Détection installé | Bouton masqué si déjà installé | Fonctionnel |
| Guide iOS | Instructions Safari | Fonctionnel |

#### H. Design et ergonomie

| Élément | Détail |
|---------|--------|
| Charte graphique | Vert #1a5c3a, Or #f5a623, Crème #fdf8f3 |
| Typographie | Outfit (titres), Nunito (corps) |
| Mobile-first | Largeur max 448px, navigation bas |
| Iconographie | Lucide React (remplacement des emojis) |
| Motif décoratif | Pattern kente sur les en-têtes |
| Langue | Français |

### 5.3 Livrables produits

| Livrable | Emplacement |
|----------|-------------|
| Code source | Repository local / GitHub (à publier) |
| README projet | `README.md` |
| Contexte développement | `context/README.md` |
| Application en ligne | https://tontine-pro.netlify.app |
| Build production | Dossier `dist/` |
| Configuration Netlify | `netlify.toml`, `public/_redirects` |
| Manifest PWA | `public/manifest.json` |
| Service Worker | `public/sw.js` |
| Icônes application | `public/icon-192.png`, `icon-512.png` |

---

## 6. DÉPLOIEMENT ET ACCESSIBILITÉ

### 6.1 Mise en production

| Élément | Détail |
|---------|--------|
| **Plateforme** | Netlify |
| **URL publique** | https://tontine-pro.netlify.app |
| **Protocole** | HTTPS (requis pour PWA) |
| **Type de déploiement** | Glisser-déposer du dossier `dist/` |
| **Routing SPA** | Redirection `/* → /index.html` configurée |

### 6.2 Progressive Web App (PWA)

| Critère PWA | Statut |
|-------------|--------|
| Manifest web (`manifest.json`) | Configuré |
| Service Worker | Actif (cache + offline basique) |
| Icônes 192×512 px | Présentes |
| `theme-color` et meta mobile | Configurés |
| Installable Android (Chrome) | Oui |
| Installable iOS (Safari) | Oui (via écran d'accueil) |
| Bouton installation in-app | Profil → « Télécharger l'application » |

### 6.3 Comment tester la démo

1. Ouvrir https://tontine-pro.netlify.app sur smartphone ou ordinateur
2. Cliquer sur **Mode démo** (coin bas droit de la page de connexion)
3. Explorer le Dashboard, les tontines, les cotisations, etc.
4. Profil → **Télécharger l'application** pour installer la PWA

---

## 7. LIMITES ACTUELLES DU PROTOTYPE

| Limite | Explication |
|--------|-------------|
| **Pas de base de données** | Toutes les données sont en mémoire (Zustand) |
| **Perte des données au refresh** | Aucune persistance locale ou cloud |
| **Authentification simulée** | Pas de vrai OTP SMS/email |
| **Paiements simulés** | Aucune connexion Orange Money, Wave, etc. |
| **Pas de backend API** | Aucun serveur métier |
| **Notifications push** | Affichage local uniquement |
| **Exports PDF/Excel** | Boutons sans fonction backend |
| **Invitations membres** | Lien / QR code non fonctionnels |
| **Mode démo en production** | À retirer ou sécuriser avant mise en prod finale |

---

## 8. TRAVAUX RESTANTS À RÉALISER

### 8.1 Priorité HAUTE (indispensable pour version finale)

| N° | Tâche | Description | Effort estimé |
|----|-------|-------------|---------------|
| H1 | **Base de données Supabase** | Créer le schéma (users, tontines, members, tours, transactions) | 1–2 semaines |
| H2 | **Authentification Supabase** | OTP réel par SMS ou email | 1 semaine |
| H3 | **Remplacer les mocks** | Connecter Zustand à Supabase (CRUD) | 2–3 semaines |
| H4 | **Row Level Security (RLS)** | Sécuriser l'accès aux données par utilisateur/rôle | 1 semaine |
| H5 | **Variables d'environnement** | `.env` pour clés Supabase | 1 jour |
| H6 | **Retirer le mode démo** | Ou le limiter à l'environnement de développement | 1 jour |

### 8.2 Priorité MOYENNE (fonctionnalités métier)

| N° | Tâche | Description | Effort estimé |
|----|-------|-------------|---------------|
| M1 | **Intégration paiements** | API Orange Money, Wave, MTN | 3–4 semaines |
| M2 | **Invitations membres** | Lien d'invitation + QR code fonctionnels | 1 semaine |
| M3 | **Export rapports** | PDF et Excel des transactions | 1 semaine |
| M4 | **Reçu de cotisation** | Téléchargement PDF après paiement | 3 jours |
| M5 | **Tirage au sort réel** | Algorithme de mélange des tours | 2 jours |
| M6 | **Recalcul cagnottes** | Mise à jour automatique quand membres changent | 2 jours |
| M7 | **Paramètres admin** | Pénalités, règles de la tontine | 1 semaine |
| M8 | **Notifications push** | Firebase Cloud Messaging + Service Worker | 1–2 semaines |
| M9 | **Édition profil** | Modifier téléphone, email, mot de passe | 3 jours |
| M10 | **Repository GitHub** | Versionning + CI/CD Netlify automatique | 2 jours |

### 8.3 Priorité BASSE (améliorations)

| N° | Tâche | Description |
|----|-------|-------------|
| B1 | Optimiser les icônes PWA (réduire taille fichiers) |
| B2 | Mode offline avancé avec synchronisation différée |
| B3 | Tests automatisés (unitaires + E2E) |
| B4 | Accessibilité WCAG |
| B5 | CGU et politique de confidentialité |
| B6 | Internationalisation (Wolof, etc.) |
| B7 | Tableau de bord statistiques avancé |

### 8.4 Tableau récapitulatif par module

| Module | Fait | Reste |
|--------|------|-------|
| Authentification | UI + démo + OTP simulé | Auth Supabase réelle |
| Dashboard | Complet | Sync données cloud |
| Tontines | CRUD local | Persistance Supabase |
| Membres | CRUD local admin | Invitations, sync DB |
| Cycles / Tours | CRUD admin | Sync DB, tirage réel |
| Cotiser | Simulation complète | API paiement réelle |
| Rapports | Affichage + filtres | Export PDF/Excel |
| Notifications | Liste locale | Push + backend |
| Profil | UI + install PWA | Édition compte réelle |
| PWA | Install + SW | Optimisation offline |
| Déploiement | Netlify OK | CI/CD automatique |
| Sécurité | Routes protégées | RLS, validation serveur |

---

## 9. PLANNING PRÉVISIONNEL

| Phase | Période suggérée | Contenu |
|-------|------------------|---------|
| **Phase 1** | Semaines 1–3 | Supabase : schéma, auth, RLS, remplacement mocks |
| **Phase 2** | Semaines 4–6 | Paiements mobile money, reçus, exports |
| **Phase 3** | Semaines 7–8 | Notifications push, invitations, paramètres admin |
| **Phase 4** | Semaines 9–10 | Tests, sécurité, retrait mode démo, documentation finale |
| **Phase 5** | Semaine 11+ | Rédaction mémoire, soutenance, retours directeur |

*Planning indicatif — à ajuster avec le directeur de mémoire.*

---

## 10. CONCLUSION

Le projet **TontinePro** a atteint une étape significative : un **prototype frontend complet**, **déployé en ligne** à l'adresse **https://tontine-pro.netlify.app**, installable comme **PWA** sur smartphone. L'interface couvre l'ensemble du parcours utilisateur (authentification, gestion des tontines, membres, cycles, cotisations, rapports, profil) avec une ergonomie mobile adaptée au contexte ouest-africain.

Les travaux restants portent principalement sur la **couche backend** (base de données Supabase, authentification réelle, paiements mobile money) et la **mise en production sécurisée**. Le prototype actuel constitue une base solide pour valider l'expérience utilisateur et présenter une démonstration concrète au directeur de mémoire.

**Prochaine étape recommandée :** connexion à Supabase et authentification réelle.

---

## ANNEXES

### Annexe A — Technologies et versions

React 19 · TypeScript 5.7 · Vite 8 · Tailwind CSS 4 · Zustand 5 · React Router 7 · Lucide React 1.27 · Netlify

### Annexe B — URL et accès

- **Application :** https://tontine-pro.netlify.app
- **Accès démo :** Page connexion → bouton « Mode démo »

### Annexe C — Contact projet

[À compléter : nom, email, téléphone de l'étudiant(e)]

---

*Document généré le 14 août 2026 — TontinePro v1.0.0*
