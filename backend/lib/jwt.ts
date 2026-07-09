import crypto from "crypto";

const secret = process.env.AUTH_SECRET ?? "local-dev-secret";
const TOKEN_TTL_SECONDS = 3 * 24 * 60 * 60;

type JwtPayload = {
  userId: string;
  exp: number;
  iat: number;
};

function base64url(input: string | Buffer) {
  return Buffer.from(input).toString("base64url");
}

function decodeBase64url(value: string) {
  return Buffer.from(value, "base64url").toString("utf8");
}

export function createToken(userId: string) {
  const header = base64url(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const iat = Math.floor(Date.now() / 1000);
  const payload = base64url(JSON.stringify({ userId, iat, exp: iat + TOKEN_TTL_SECONDS }));
  const signature = crypto.createHmac("sha256", secret).update(`${header}.${payload}`).digest("base64url");
  return `${header}.${payload}.${signature}`;
}

export function verifyToken(header?: string): string | undefined {
  const token = header?.replace(/^Bearer\s+/i, "");
  if (!token) return undefined;
  const parts = token.split(".");
  if (parts.length !== 3) return undefined;
  const [tokenHeader, payloadPart, signature] = parts;
  const expected = crypto
    .createHmac("sha256", secret)
    .update(`${tokenHeader}.${payloadPart}`)
    .digest("base64url");
  if (signature !== expected) return undefined;
  try {
    const payload = JSON.parse(decodeBase64url(payloadPart)) as JwtPayload;
    if (!payload.userId || !payload.exp || payload.exp < Math.floor(Date.now() / 1000)) {
      return undefined;
    }
    return payload.userId;
  } catch {
    return undefined;
  }
}
