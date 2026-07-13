# Multi-target image for Pulseboard.
#   docker build --target backend  -t pulseboard-api .
#   docker build --target frontend -t pulseboard-web --build-arg EXPO_PUBLIC_API_URL=http://localhost:3001 .
# Or use docker compose (see docker-compose.yml).

FROM node:20-bookworm-slim AS deps
WORKDIR /app
RUN apt-get update \
  && apt-get install -y --no-install-recommends ca-certificates \
  && rm -rf /var/lib/apt/lists/*
COPY package.json package-lock.json ./
COPY patches ./patches
ENV HUSKY=0
RUN npm ci --ignore-scripts && npx patch-package

# ----- Backend (Next.js API on :3001) -----
FROM deps AS backend-build
COPY backend ./backend
COPY tsconfig.json ./
RUN npx next build backend

FROM node:20-bookworm-slim AS backend
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3001
COPY package.json package-lock.json ./
COPY --from=deps /app/node_modules ./node_modules
COPY backend ./backend
COPY --from=backend-build /app/backend/.next ./backend/.next
EXPOSE 3001
CMD ["npx", "next", "start", "backend", "-p", "3001"]

# ----- Frontend (Expo web static export) -----
FROM deps AS frontend-build
COPY app.json App.tsx index.js babel.config.js metro.config.js tsconfig.json ./
COPY assets ./assets
COPY src ./src
ARG EXPO_PUBLIC_API_URL=http://localhost:3001
ENV EXPO_PUBLIC_API_URL=$EXPO_PUBLIC_API_URL
ENV EXPO_NO_TELEMETRY=1
RUN npx expo export --platform web

FROM nginx:1.27-alpine AS frontend
COPY docker/nginx-web.conf /etc/nginx/conf.d/default.conf
COPY --from=frontend-build /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
