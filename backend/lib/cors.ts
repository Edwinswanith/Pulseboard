import type { NextApiRequest, NextApiResponse } from "next";

const allowedOrigins = new Set([
  "http://localhost:8081",
  "http://127.0.0.1:8081",
  "http://localhost:19006",
  "http://127.0.0.1:19006"
]);

function isLocalExpoDevOrigin(origin: string) {
  try {
    const url = new URL(origin);
    return (
      url.protocol === "http:" &&
      (url.hostname === "localhost" || url.hostname === "127.0.0.1")
    );
  } catch {
    return false;
  }
}

function isDevTunnelOrigin(origin: string) {
  try {
    const url = new URL(origin);
    return url.protocol === "https:" && url.hostname.endsWith(".inc1.devtunnels.ms");
  } catch {
    return false;
  }
}

function getConfiguredOrigins() {
  const origins = process.env.ALLOWED_ORIGINS?.split(",")
    .map((value) => value.trim())
    .filter(Boolean);

  return origins ?? [];
}

function getDeploymentOrigins() {
  const origins: string[] = [];
  const vercelUrl = process.env.VERCEL_URL?.trim();
  const siteUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();

  if (vercelUrl) {
    origins.push(`https://${vercelUrl}`);
  }
  if (siteUrl) {
    origins.push(siteUrl.startsWith("http") ? siteUrl : `https://${siteUrl}`);
  }

  return origins;
}

function isAllowedOrigin(origin: string) {
  if (allowedOrigins.has(origin)) return true;

  for (const allowed of [...getDeploymentOrigins(), ...getConfiguredOrigins()]) {
    if (origin === allowed) return true;
  }

  if (process.env.NODE_ENV === "production") return false;
  return isLocalExpoDevOrigin(origin) || isDevTunnelOrigin(origin);
}

export function applyCors(req: NextApiRequest, res: NextApiResponse) {
  const origin = req.headers.origin;
  if (origin && isAllowedOrigin(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
  }
  res.setHeader("Vary", "Origin");
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,PUT,DELETE,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization, X-Platform");
  res.setHeader("Access-Control-Max-Age", "86400");

  if (req.method === "OPTIONS") {
    res.status(204).end();
    return true;
  }
  return false;
}
