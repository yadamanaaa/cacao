# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **Frontend**: React + Vite + Tailwind CSS + shadcn/ui

## Structure

```text
artifacts-monorepo/
├── artifacts/              # Deployable applications
│   ├── api-server/         # Express API server
│   └── choco-app/          # React + Vite chocolate app (frontend)
├── lib/                    # Shared libraries
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   └── db/                 # Drizzle ORM schema + DB connection
├── scripts/                # Utility scripts
│   └── src/                # Individual .ts scripts
├── pnpm-workspace.yaml
├── tsconfig.base.json
├── tsconfig.json
└── package.json
```

## App: Cacaolog (Chocolate App)

A Japanese-language chocolate recommendation and collection app with 4 main pages:

1. **おすすめ (/)** - Mood/scene-based recommendations with drink pairing, sweetness preference, and budget selector
2. **図鑑 (/search)** - Chocolate encyclopedia with search + 5 filters: ブランド, 産地, カカオ含有量, 甘さ, 価格帯
3. **マイリスト (/collection)** - Track eaten & wishlist chocolates with purchase place, sweetness/price info
4. **診断 (/diagnosis)** - Personality & mood/condition diagnosis with expanded questions (甘さ好み, 予算感度, 食感好み, ブランド志向)

### Database Tables
- `users` - User accounts (email unique, passwordHash, nickname, ageGroup, gender, chocoFrequency, chocoScenes[], flavorPreferences[], avgPurchasePrice, favoriteBrands, createdAt, updatedAt)
- `chocolates` - Chocolate catalog (name, brand, category, origin, cacao%, flavorProfile, description, brandStory, imageUrl, price, moodTags, sceneTags, pairingTags, shape, ingredients, salesChannel, method, certifications, **sweetnessLevel** (1-5), **bitternessLevel** (1-5))
- `chocolate_logs` - User's eaten/wishlist records with ratings, notes, **purchasePlace**, **shopName**, **shopPlaceId**, **shopLat** (real), **shopLng** (real), **userId** FK→users (onDelete CASCADE)
- `chocolate_reviews` - Sensory evaluation reviews (rating, sweetness, bitterness, textures, acidType, fillings, pairingDrinks, comment, **logId** FK→chocolate_logs with onDelete SET NULL, **reviewedAt** timestamp, **userId** FK→users onDelete CASCADE)
- `session` - express-session store (connect-pg-simple)

### Authentication
- Session-based auth with express-session + connect-pg-simple (cookie: `cacaolog.sid`)
- Password hashing: Node.js crypto.scrypt with random salt
- SESSION_SECRET env var required in production (fails fast if missing)
- 2-step registration: STEP1 (email/password/nickname/ageGroup/gender required), STEP2 (chocoFrequency/scenes/flavors/price/brands optional)
- Login with "remember me" (extends session to 30 days)
- Route guards: RequireAuth redirects to /login; GuestOnly redirects logged-in users to /
- All data routes (logs, reviews) require auth and filter by userId
- Custom fetch sends credentials: "include" by default for cookie-based auth

### API Endpoints
- `POST /api/auth/register` - 2-step registration (STEP1+STEP2 fields)
- `POST /api/auth/login` - Login with email/password/rememberMe
- `POST /api/auth/logout` - Logout (destroy session)
- `GET /api/auth/me` - Get current user profile
- `PATCH /api/auth/profile` - Update profile fields + optional password change
- `GET /api/chocolates` - List/search chocolates (params: q, category, origin, brand, minCacao, maxCacao, sweetnessLevel)
- `GET /api/chocolates/:id` - Get chocolate detail
- `POST /api/chocolates/compare` - Compare chocolates by IDs
- `POST /api/recommend` - Get recommendations based on mood/scene/pairing/freeText
- `GET /api/chocolate-logs` - List user logs (param: type=eaten|wishlist) [auth required, userId filtered]
- `POST /api/chocolate-logs` - Create log entry [auth required]
- `PATCH /api/chocolate-logs/:id` - Update log entry [auth required, userId ownership]
- `DELETE /api/chocolate-logs/:id` - Delete log entry [auth required, userId ownership]
- `GET /api/chocolates/:id/reviews` - List reviews for a chocolate
- `POST /api/chocolates/:id/reviews` - Submit a sensory review [auth required, logId ownership check]
- `POST /api/diagnosis` - Get personality/mood diagnosis
- `GET /api/places/autocomplete` - Google Places proxy (returns [] if no API key)
- `GET /api/places/:placeId` - Place detail (name, coords)
- `GET /api/brands` - List distinct brands
- `GET /api/categories` - List categories
- `GET /api/origins` - List origins

### Seed Data
- 20 Japanese/international chocolates with full details including sweetnessLevel and bitternessLevel (1-5 scale)
- Run seed: `pnpm --filter @workspace/scripts run seed-chocolates`
- Seed script clears reviews, logs, and chocolates before reseeding

### Design
- Dark warm chocolate-brown theme: background hsl(20,15%,8%), primary hsl(32,60%,50%) warm gold, cards hsl(22,15%,12%)
- All UI text in Japanese
- Tab icons: Sparkles (おすすめ), Library (図鑑), Heart (マイリスト), BookOpen (診断), User (マイページ)
- Auth pages: /login (ログイン), /register (新規登録 with 2-step flow), /mypage (マイページ with profile edit)

### Consumer Survey Insights (driving feature priorities)
- Top priorities: 価格(74%), ブランド(56%), 限定性(41%), 甘さ(48%), カカオ%(44%), 口溶け・食感(41%)
- Top scenes: コーヒーと(52%), イベント(48%), 仕事中(44%), リラックス(41%)

## TypeScript & Composite Projects

Every package extends `tsconfig.base.json` which sets `composite: true`. The root `tsconfig.json` lists all packages as project references.

- **Always typecheck from the root** — run `pnpm run typecheck`
- **`emitDeclarationOnly`** — we only emit `.d.ts` files during typecheck

### api-zod Export Note
`lib/api-zod/src/index.ts` re-exports Zod schemas from `generated/api.ts` and type-only exports from `generated/types/` to avoid duplicate export conflicts.

## Root Scripts

- `pnpm run build` — runs `typecheck` first, then recursively runs `build` in all packages
- `pnpm run typecheck` — runs `tsc --build --emitDeclarationOnly` using project references

## Packages

### `artifacts/api-server` (`@workspace/api-server`)

Express 5 API server with routes for chocolates, logs, recommendations, and diagnosis.

### `artifacts/choco-app` (`@workspace/choco-app`)

React + Vite frontend with wouter routing, React Query for data fetching, Tailwind CSS + shadcn/ui for styling. Uses framer-motion for animations. Includes ShopPicker component for Google Places autocomplete (gracefully handles missing API key) and ReviewForm with logId linking + reviewedAt date picker.

### `lib/db` (`@workspace/db`)

Database layer using Drizzle ORM with PostgreSQL. Tables: chocolates, chocolate_logs, chocolate_reviews.

### `lib/api-spec` (`@workspace/api-spec`)

OpenAPI 3.1 spec and Orval codegen config.

### `lib/api-zod` (`@workspace/api-zod`)

Generated Zod schemas from the OpenAPI spec.

### `lib/api-client-react` (`@workspace/api-client-react`)

Generated React Query hooks and fetch client from the OpenAPI spec.

### `scripts` (`@workspace/scripts`)

Utility scripts including seed-chocolates for populating chocolate data.
