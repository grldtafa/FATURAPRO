# FaturaPro

Application SaaS de facturation professionnelle pour les entreprises et auto-entrepreneurs français.

## Stack

- **Frontend** : Next.js 14 (App Router) + TypeScript
- **UI** : Tailwind CSS + shadcn/ui
- **Base de données** : Supabase (PostgreSQL + Auth)
- **PDF** : @react-pdf/renderer
- **Emails** : Resend
- **Paiements** : Stripe
- **Déploiement** : Vercel

## Installation

### Prérequis
- Node.js 18+
- Compte [Supabase](https://supabase.com)
- Compte [Resend](https://resend.com)
- Compte [Stripe](https://stripe.com)

### 1. Cloner et installer les dépendances

```bash
npm install
```

### 2. Variables d'environnement

Copiez `.env.local.example` en `.env.local` et remplissez les valeurs :

```bash
cp .env.local.example .env.local
```

### 3. Configurer Supabase

1. Créez un projet sur [supabase.com](https://supabase.com)
2. Allez dans **SQL Editor** et exécutez le fichier `supabase/migrations/001_initial_schema.sql`
3. Copiez l'**URL** et les **clés API** dans `.env.local`

### 4. Configurer Stripe

1. Créez 2 produits dans le dashboard Stripe :
   - **FaturaPro Pro** → 9 €/mois
   - **FaturaPro Business** → 19 €/mois
2. Copiez les **Price IDs** dans `.env.local`
3. Configurez le webhook Stripe vers `{NEXT_PUBLIC_APP_URL}/api/webhooks/stripe`
   - Événements : `checkout.session.completed`, `customer.subscription.updated`, `customer.subscription.deleted`

### 5. Configurer Resend

1. Créez un compte sur [resend.com](https://resend.com)
2. Copiez la clé API dans `.env.local`
3. Vérifiez votre domaine d'envoi

### 6. Lancer en développement

```bash
npm run dev
```

L'application sera disponible sur [http://localhost:3000](http://localhost:3000)

## Architecture

```
faturapro/
├── app/
│   ├── (auth)/                  # Pages de connexion/inscription
│   ├── (dashboard)/             # Application principale
│   │   ├── dashboard/           # KPIs et vue d'ensemble
│   │   ├── invoices/            # Gestion des factures
│   │   ├── quotes/              # Gestion des devis
│   │   ├── clients/             # Gestion des clients
│   │   ├── products/            # Catalogue produits/services
│   │   └── settings/            # Paramètres
│   └── api/                     # Routes API serverless
├── components/
│   ├── invoice/                 # Composants facture
│   ├── pdf/                     # Templates PDF react-pdf
│   ├── dashboard/               # Composants tableau de bord
│   └── ui/                      # shadcn/ui components
├── lib/
│   ├── supabase/                # Clients Supabase
│   ├── pdf/                     # Génération PDF
│   ├── email/                   # Envoi d'emails
│   ├── stripe/                  # Client Stripe
│   ├── utils/                   # Utilitaires (TVA, dates, formatters)
│   └── validations/             # Schemas Zod
├── types/                       # Types TypeScript
└── supabase/migrations/         # Migrations SQL
```

## Fonctionnalités

- ✅ Authentification (email/mot de passe)
- ✅ Gestion des factures (CRUD, numérotation séquentielle)
- ✅ Calcul automatique TVA (0%, 5.5%, 10%, 20%)
- ✅ Auto-entrepreneur : détection franchise TVA
- ✅ Génération PDF (3 templates : Modern, Classic, Minimal)
- ✅ Envoi par email (Resend)
- ✅ Gestion des clients et catalogue produits
- ✅ Devis avec conversion en facture
- ✅ Tableau de bord avec KPIs et graphiques
- ✅ Mentions légales automatiques (CGI art. 293B, pénalités retard)
- ✅ Abonnements Stripe (Free / Pro / Business)
- ✅ Row Level Security Supabase
- ✅ Numérotation atomique sans doublon

## Déploiement sur Vercel

```bash
vercel deploy
```

Ajoutez toutes les variables d'environnement dans les paramètres Vercel.
