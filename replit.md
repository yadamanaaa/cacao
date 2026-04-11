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
2. **図鑑 (/search)** - Product catalog with search, brand/cacao/sweetness filters, compare selection, product registration link
3. **商品詳細 (/product/:id)** - Product detail with info, sensory average, reviews, review reporting, review form with optional shop picker
4. **商品登録 (/product/register)** - Search-first product registration with duplicate check, brand selection/creation
5. **マイリスト (/collection)** - Two-tab collection: 食べた (reviewed chocolates with delete) + 食べたい (wishlist of liked products from catalog)
6. **診断 (/diagnosis)** - Personality & mood diagnosis
7. **比較 (/compare)** - Side-by-side product comparison table
8. **管理 (/admin)** - Admin dashboard with tabs: product/brand approval, review report handling, duplicate report resolution (RequireAdmin guard)
9. **マスター管理 (/master)** - Owner master page for full CRUD management: list all products/brands (with search/status filter), add new products/brands directly (auto-approved), edit/delete any product/brand, status toggling (RequireAdmin guard)
10. **顧客分析 (/analytics)** - Admin-only analytics dashboard: overview stats, user-by-user profiles with taste/brand/scene data, age×gender segments, category/brand popularity, consumption scene analysis, flavor×segment cross-tabs, pairing drink analysis, mood tag analysis. CSV export for both user profiles and segment summaries (Excel-compatible with BOM UTF-8).

### Data Architecture (v2 — Brand/Product/Store/Review split)

**Entities:**
- `users` - User accounts (email, passwordHash, nickname, ageGroup, gender, chocoFrequency, chocoScenes[], flavorPreferences[], avgPurchasePrice, favoriteBrands, **isAdmin** boolean, createdAt, updatedAt)
- `brands` - Chocolate brands (name, nameKana, country, description, logoUrl, **status** pending/approved/rejected, **source** official/user, createdBy FK→users)
- `products` - Chocolate products (brandId FK→brands, name, nameKana, category, origin, cacaoPercentage, flavorProfile[], description, imageUrl, price, shape, ingredients, salesChannel, method, certifications[], sweetnessLevel, bitternessLevel, moodTags[], sceneTags[], pairingTags[], **status** pending/approved/rejected, **source** official/user, createdBy FK→users)
- `stores` - Google Places stores (placeId PK text, name, address, lat, lng)
- `reviews` - User reviews (productId FK→products, storeId FK→stores nullable, userId FK→users, rating 1-5, sweetness 1-5, bitterness 1-5, textures[], acidType, fillings[], pairingDrinks[], comment, reviewedAt)
- `review_reports` - Review moderation reports (reviewId, userId, reason, status pending/resolved/dismissed)
- `duplicate_reports` - Duplicate entity reports (entityType product/brand, sourceId, duplicateId, userId, status pending/resolved/dismissed)
- `wishlist` - User wishlist / want-to-eat list (userId FK→users, productId FK→products, unique constraint on userId+productId)
- `session` - express-session store (connect-pg-simple)

### Authentication
- Session-based auth with express-session + connect-pg-simple (cookie: `cacaolog.sid`)
- Password hashing: Node.js crypto.scrypt with random salt
- SESSION_SECRET env var required in production (fails fast if missing)
- 2-step registration: STEP1 (email/password/nickname/ageGroup/gender required), STEP2 (chocoFrequency/scenes/flavors/price/brands optional)
- Login with "remember me" (extends session to 30 days)
- Route guards: RequireAuth redirects to /login; GuestOnly redirects logged-in users to /
- Admin check: isAdmin boolean on users table, requireAdmin middleware

### API Endpoints

**Auth:**
- `POST /api/auth/register` - 2-step registration
- `POST /api/auth/login` - Login with email/password/rememberMe
- `POST /api/auth/logout` - Logout (destroy session)
- `GET /api/auth/me` - Get current user profile (includes isAdmin)
- `PATCH /api/auth/profile` - Update profile fields

**Products:**
- `GET /api/products` - List products (params: q, category, origin, brandId, minCacao, maxCacao, sweetnessLevel, status)
- `GET /api/products/:id` - Get product detail (joins brand name)
- `GET /api/products/check-duplicates` - Duplicate detection (params: name, brandId)
- `POST /api/products/compare` - Compare products by IDs
- `POST /api/products` - Create product (user-submitted, status=pending) [auth]

**Brands:**
- `GET /api/brands` - List brands (params: q, status)
- `GET /api/brands/:id` - Get brand detail
- `POST /api/brands` - Create brand (user-submitted, status=pending) [auth]

**Stores:**
- `GET /api/stores/:placeId` - Get store by Google Place ID
- `POST /api/stores` - Create or get-if-exists store [auth]

**Reviews:**
- `GET /api/products/:id/reviews` - List reviews for a product (includes nickname)
- `GET /api/my/reviews` - List current user's reviews (includes productName) [auth]
- `POST /api/reviews` - Create review [auth]
- `DELETE /api/reviews/:id` - Delete own review [auth]

**Reports:**
- `POST /api/review-reports` - Report a review [auth]
- `POST /api/duplicate-reports` - Report a duplicate [auth]

**Recommendations & Diagnosis:**
- `POST /api/recommend` - Get recommendations based on mood/pairing/freeText
- `POST /api/diagnosis` - Personality/mood diagnosis
- `GET /api/categories` - List distinct product categories
- `GET /api/origins` - List distinct product origins

**Admin (requireAuth + requireAdmin):**
- `GET /api/admin/products/all` - List all products (with search q, status filter)
- `GET /api/admin/brands/all` - List all brands (with search q, status filter)
- `POST /api/admin/products` - Create product directly (auto-approved)
- `PUT /api/admin/products/:id` - Update any product fields
- `DELETE /api/admin/products/:id` - Delete product and its reviews
- `POST /api/admin/brands` - Create brand directly (auto-approved)
- `PUT /api/admin/brands/:id` - Update any brand fields
- `DELETE /api/admin/brands/:id` - Delete brand (must have no products)
- `GET /api/admin/products/pending` - List pending products
- `GET /api/admin/brands/pending` - List pending brands
- `PATCH /api/admin/products/:id/status` - Approve/reject product
- `PATCH /api/admin/brands/:id/status` - Approve/reject brand
- `DELETE /api/admin/reviews/:id` - Admin delete review
- `GET /api/admin/review-reports` - List review reports
- `PATCH /api/admin/review-reports/:id/status` - Update report status
- `GET /api/admin/duplicate-reports` - List duplicate reports
- `PATCH /api/admin/duplicate-reports/:id/status` - Update report status

**Analytics (requireAuth + requireAdmin):**
- `GET /api/admin/analytics/user-profiles` - All non-admin users with taste/brand/scene/wishlist data
- `GET /api/admin/analytics/segment-summary` - Age×gender segments, category/brand popularity, scenes, flavors, moods, pairings
- `GET /api/admin/analytics/export/user-profiles` - CSV download of user profiles (BOM UTF-8)
- `GET /api/admin/analytics/export/segment-summary` - CSV download of segment summaries (BOM UTF-8)

**Wishlist:**
- `GET /api/wishlist` - List user's wishlist items (with product+brand info) [auth]
- `POST /api/wishlist` - Add product to wishlist [auth]
- `DELETE /api/wishlist/:productId` - Remove product from wishlist [auth]
- `GET /api/wishlist/check/:productId` - Check if product is wishlisted [auth]

**Places:**
- `GET /api/places/autocomplete` - Google Places proxy
- `GET /api/places/:placeId` - Place detail

### Seed Data
- 12 brands + 20 products with full details, all status=approved, source=official
- Run seed: `pnpm --filter @workspace/scripts run seed-chocolates`
- Seed script clears reports, reviews, products, brands before reseeding

### Design
- Dark warm chocolate-brown theme: background hsl(20,15%,8%), primary hsl(32,60%,50%) warm gold, cards hsl(22,15%,12%)
- All UI text in Japanese
- Tab icons: Sparkles (おすすめ), Library (図鑑), Heart (マイリスト), BookOpen (診断), User (マイページ)
- Auth pages: /login (ログイン), /register (新規登録 with 2-step flow), /mypage (マイページ with profile edit)

### Consumer Survey Insights (driving feature priorities)
- Top priorities: 価格(74%), ブランド(56%), 限定性(41%), 甘さ(48%), カカオ%(44%), 口溶け・食感(41%)
- Top scenes: コーヒーと(52%), イベント(48%), 仕事中(44%), リラックス(41%)

## CRITICAL Notes
- api-server esbuild cannot bundle `zod` or `zod/v4` directly — use manual validation or import from `@workspace/api-zod` only
- use-compare-store hook file must stay as `.tsx` (not `.ts`)
- Session cookie name: `cacaolog.sid`; SESSION_SECRET env var required in production
- Password validation: 6+ alphanumeric chars only (`/^[a-zA-Z0-9]{6,}$/`)
- connect-pg-simple needs `pool as any` cast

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

Express 5 API server with routes for products, brands, stores, reviews, reports, admin, recommendations, and diagnosis.

### `artifacts/choco-app` (`@workspace/choco-app`)

React + Vite frontend with wouter routing, React Query for data fetching, Tailwind CSS + shadcn/ui for styling. Uses framer-motion for animations.

### `lib/db` (`@workspace/db`)

Database layer using Drizzle ORM with PostgreSQL. Tables: users, brands, products, stores, reviews, review_reports, duplicate_reports, wishlist.

### `lib/api-spec` (`@workspace/api-spec`)

OpenAPI 3.1 spec and Orval codegen config.

### `lib/api-zod` (`@workspace/api-zod`)

Generated Zod schemas from the OpenAPI spec.

### `lib/api-client-react` (`@workspace/api-client-react`)

Generated React Query hooks and fetch client from the OpenAPI spec.

### `scripts` (`@workspace/scripts`)

Utility scripts including seed-chocolates for populating chocolate data.
