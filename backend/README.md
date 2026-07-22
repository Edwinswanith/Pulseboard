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

Local development values live in `backend/.env.local`, which is ignored by git.
