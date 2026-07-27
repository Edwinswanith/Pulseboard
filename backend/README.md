# Backend

Run the API with:

```bash
npm run backend
```

The API routes live in `backend/pages/api` and match the MVP contract:

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/user/profile`
- `PUT /api/user/profile`
- `DELETE /api/user/profile`
- `POST /api/health/sync`
- `GET /api/health/today`
- `GET /api/health/history?range=7d`
- `GET /api/health/history?range=30d`
- `GET /api/device/status`

`backend/prisma/schema.prisma` defines the MongoDB-ready data model. Runtime persistence uses the official MongoDB driver and reads:

- `MONGODB_URI`
- `MONGODB_DB`
- `AUTH_SECRET`

Local development values live in `backend/.env.local`, which is ignored by git.

## Vercel (web + API on one URL)

From the repo root:

```bash
npm run vercel-build
npx next start -p 4000
```

This exports the Expo web app into `public/`, links `backend/pages` for API routes, and runs `next build` at the repo root so Vercel can trace dependencies correctly.

| Setting | Value |
|---|---|
| Root Directory | `./` |
| Build Command | `npm run vercel-build` |
| Output Directory | default (leave empty) |
| Install Command | `HUSKY=0 npm ci` |

Set `MONGODB_URI`, `MONGODB_DB`, and `AUTH_SECRET` in the Vercel dashboard. Native iOS/Android builds still need `EXPO_PUBLIC_API_URL` pointing at the deployed Vercel URL.
