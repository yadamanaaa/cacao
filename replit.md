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

## App: ChocoLife (Chocolate App)

A Japanese-language chocolate recommendation and collection app with 4 main pages:

1. **おすすめ (/)** - Mood/scene-based chocolate recommendations with drink pairing
2. **図鑑 (/search)** - Chocolate encyclopedia with search, filter, compare
3. **マイリスト (/collection)** - Track eaten & wishlist chocolates
4. **診断 (/diagnosis)** - Personality & mood/condition diagnosis

### Database Tables
- `chocolates` - Chocolate catalog (name, brand, category, origin, cacao%, flavor profile, mood/scene/pairing tags, shape, ingredients, salesChannel, method, certifications)
- `chocolate_logs` - User's eaten/wishlist records with ratings and notes
- `chocolate_reviews` - Sensory evaluation reviews (rating, meltSpeed, sweetnessWeight, temperatureChange, moistureLevel, textures, acidType, bitterType, sweetType, comment)

### API Endpoints
- `GET /api/chocolates` - List/search chocolates (params: q, category, origin, minCacao, maxCacao)
- `GET /api/chocolates/:id` - Get chocolate detail
- `POST /api/chocolates/compare` - Compare chocolates by IDs
- `POST /api/recommend` - Get recommendations based on mood/scene/pairing/freeText
- `GET /api/chocolate-logs` - List user logs (param: type=eaten|wishlist)
- `POST /api/chocolate-logs` - Create log entry
- `PATCH /api/chocolate-logs/:id` - Update log entry
- `DELETE /api/chocolate-logs/:id` - Delete log entry
- `GET /api/chocolates/:id/reviews` - List reviews for a chocolate
- `POST /api/chocolates/:id/reviews` - Submit a sensory review
- `POST /api/diagnosis` - Get personality/mood diagnosis
- `GET /api/categories` - List categories
- `GET /api/origins` - List origins

### Seed Data
- 20 Japanese/international chocolates with full details (mood/scene/pairing tags, shape, ingredients, sales channel, method, certifications)
- Run seed: `pnpm --filter @workspace/scripts run seed-chocolates`

## TypeScript & Composite Projects

Every package extends `tsconfig.base.json` which sets `composite: true`. The root `tsconfig.json` lists all packages as project references.

- **Always typecheck from the root** — run `pnpm run typecheck`
- **`emitDeclarationOnly`** — we only emit `.d.ts` files during typecheck

## Root Scripts

- `pnpm run build` — runs `typecheck` first, then recursively runs `build` in all packages
- `pnpm run typecheck` — runs `tsc --build --emitDeclarationOnly` using project references

## Packages

### `artifacts/api-server` (`@workspace/api-server`)

Express 5 API server with routes for chocolates, logs, recommendations, and diagnosis.

### `artifacts/choco-app` (`@workspace/choco-app`)

React + Vite frontend with wouter routing, React Query for data fetching, Tailwind CSS + shadcn/ui for styling. Uses framer-motion for animations.

### `lib/db` (`@workspace/db`)

Database layer using Drizzle ORM with PostgreSQL. Tables: chocolates, chocolate_logs.

### `lib/api-spec` (`@workspace/api-spec`)

OpenAPI 3.1 spec and Orval codegen config.

### `lib/api-zod` (`@workspace/api-zod`)

Generated Zod schemas from the OpenAPI spec.

### `lib/api-client-react` (`@workspace/api-client-react`)

Generated React Query hooks and fetch client from the OpenAPI spec.

### `scripts` (`@workspace/scripts`)

Utility scripts including seed-chocolates for populating chocolate data.
