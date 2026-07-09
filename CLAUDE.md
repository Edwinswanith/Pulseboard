# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

A cross-platform (Android/iOS/Web) health activity dashboard: React Native + Expo frontend, Next.js API routes backend. Users register/login, complete onboarding, connect a platform health source, and view heart rate / steps / calories / distance. It is intentionally an MVP — see `prompt.md` for the full original product spec (screens, data model, acceptance criteria) that the codebase implements.

Not a medical, fitness-coaching, or smartwatch-pairing app. No Apple Watch BLE pairing and no watchOS app — Apple Watch data flows in via the paired iPhone's HealthKit only.

## Commands

Run from the repo root (`apple_watch/`):

- `npm install` — install deps
- `npm run dev:web` — start Expo for web
- `npm run android` — start Expo for Android
- `npm run ios` — start Expo for iOS
- `npm run backend` — start the Next.js API on port 3001 (`next dev backend -p 3001`)
- `npm run typecheck` — `tsc --noEmit` across the whole repo (root `tsconfig.json` includes both `src` and `backend`)
- `npm run prisma:generate` — generate the Prisma client from `backend/prisma/schema.prisma`
- `npm run prisma:migrate` — run a Prisma migration against `DATABASE_URL`

There is no test/lint script configured — don't invent one; verify changes via `npm run typecheck` and by running the relevant `dev:web`/`backend` process.

The frontend and backend must be run as two separate processes (`npm run dev:web` + `npm run backend`) during development; the frontend talks to the backend over HTTP via `EXPO_PUBLIC_API_URL` (defaults to `http://localhost:3001`).

## Architecture

### Screen navigation is a Zustand field, not a router

There is no `react-navigation`. `App.tsx` renders exactly one screen component based on `useAppStore().screen` (a string union in [appStore.ts](src/store/appStore.ts)). Navigating means calling `setScreen("home")` etc. `AppShell` ([AppShell.tsx](src/components/AppShell.tsx)) wraps every screen and shows a bottom tab bar only when a `token` exists and the current screen isn't splash/login/register/onboarding/connect. When adding a screen: add it to the `ScreenName` union, render it in `App.tsx`, and navigate to it via `setScreen`.

### Health provider abstraction — the core architectural rule

The UI must never call HealthKit/Health Connect APIs directly; it only calls the `HealthProvider` interface defined in [types.ts](src/healthProvider/types.ts) (`requestPermissions`, `getPermissionStatus`, `getTodaySummary`, `getHeartRateHistory`, `getActivityHistory`, `syncToBackend`, `getDeviceStatus`, `setDemoMode`).

Platform selection happens two ways simultaneously — don't break either:
- Metro/RN resolves `index.ios.ts` / `index.android.ts` / `index.web.ts` automatically by platform extension.
- [healthProvider/index.ts](src/healthProvider/index.ts) additionally branches on `Platform.OS` as a plain (non-extension) fallback entry point.

`DemoCapableProvider` ([baseProvider.ts](src/healthProvider/baseProvider.ts)) implements all the shared demo-mode plumbing. `IosHealthKitProvider` and `AndroidHealthConnectProvider` extend it and only override `requestPermissions` (lazily `require()`s the optional native module — `@kingstinct/react-native-healthkit` / `react-native-health-connect` — inside a try/catch) and `getTodaySummary`. If the native module is missing, unavailable, or permission is denied, the provider silently falls back to demo data — it must never throw/crash the app. Demo data generators live in [demoData.ts](src/healthProvider/demoData.ts).

When extending health data support (new metric, new platform, real BLE smart-band support), extend the `HealthProvider` interface and implement it per-platform — don't add ad-hoc platform checks in screen components.

### Backend is a separate Next.js app rooted at `backend/`

API routes live in `backend/pages/api/**` matching the contract in [backend/README.md](backend/README.md) (auth register/login, user profile GET/PUT, health sync/today/history, device status). Each handler:
1. Calls `applyCors(req, res)` first ([cors.ts](backend/lib/cors.ts)) and returns early on `OPTIONS`/disallowed origin — origins are hardcoded to Expo's local dev ports (8081, 19006).
2. Resolves the user via `requireUserId(req.headers.authorization)` ([store.ts](backend/lib/store.ts)), which verifies a custom HMAC-signed token (not JWT) and **defaults to `"demo-user"` if no/invalid token** — i.e. auth is currently non-enforcing by design for MVP demo purposes.
3. Reads/writes `backend/data.json` via `readDb`/`writeDb` as the actual persistence layer.

`backend/prisma/schema.prisma` defines the intended Postgres schema (User/HealthSummary/DeviceConnection) but **no route currently uses the Prisma client** — the JSON file store is the real datastore until Prisma is wired in. If asked to "use the database," that means replacing the `backend/lib/store.ts` JSON read/write calls with Prisma client calls, matching the existing schema's field names.

### Two tsconfigs, two type worlds

Root [tsconfig.json](tsconfig.json) covers `App.tsx`, `index.js`, `src/`, and `backend/` (RN/Expo target, `jsx: react-native`). [backend/tsconfig.json](backend/tsconfig.json) is the Next.js-managed config for the backend build. Frontend types ([src/healthProvider/types.ts](src/healthProvider/types.ts), [src/types/user.ts](src/types/user.ts)) and backend types ([backend/lib/store.ts](backend/lib/store.ts) `Stored*` types, `schema.prisma`) are intentionally separate/duplicated shapes, not a shared package — keep field names in sync by hand when changing the data model.

### UI primitives

[src/components/ui.tsx](src/components/ui.tsx) exports the shared design primitives (`Page`, `Card`, `Title`, `Body`, `Label`, `Button`, `Field`, `colors`, ...) used by every screen. Use these instead of raw `View`/`Text`/`StyleSheet` for new screens to keep styling consistent.
