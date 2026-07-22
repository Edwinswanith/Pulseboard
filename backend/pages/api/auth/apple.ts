import type { NextApiRequest, NextApiResponse } from "next";
import { applyCors } from "../../../lib/cors";
import { createToken, ensureIndexes, getCollections, publicUser } from "../../../lib/store";

type AppleTokenInfo = {
  aud?: string;
  sub?: string;
  email?: string;
  email_verified?: boolean | "true" | "false";
  exp?: number;
};

const appleAudiences = ["com.cogniverse.healthactivitydashboard"];

function decodeJwtPayload<T>(token: string): T | null {
  try {
    const payloadPart = token.split(".")[1];
    if (!payloadPart) return null;
    const normalized = payloadPart.replace(/-/g, "+").replace(/_/g, "/");
    const padded = normalized + "===".slice((normalized.length + 3) % 4);
    return JSON.parse(Buffer.from(padded, "base64").toString("utf8")) as T;
  } catch {
    return null;
  }
}

function verifyAppleIdentityToken(identityToken: string) {
  const tokenInfo = decodeJwtPayload<AppleTokenInfo>(identityToken);
  if (!tokenInfo) {
    throw new Error("Apple login token is invalid.");
  }

  if (!tokenInfo.aud || !appleAudiences.includes(tokenInfo.aud)) {
    throw new Error("Apple login token was issued for a different app.");
  }

  if (typeof tokenInfo.exp === "number" && tokenInfo.exp * 1000 <= Date.now()) {
    throw new Error("Apple login token has expired.");
  }

  if (!tokenInfo.sub) {
    throw new Error("Apple login token is missing an account identifier.");
  }

  const isVerified =
    tokenInfo.email_verified === undefined ||
    tokenInfo.email_verified === true ||
    tokenInfo.email_verified === "true";
  if (tokenInfo.email && !isVerified) {
    throw new Error("Apple account email is not verified.");
  }

  return tokenInfo;
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (applyCors(req, res)) return;
  if (req.method !== "POST") return res.status(405).end();

  const { identityToken, fullName } = req.body ?? {};
  if (!identityToken || typeof identityToken !== "string") {
    return res.status(400).json({ error: "Apple identity token is required." });
  }

  try {
    const tokenInfo = verifyAppleIdentityToken(identityToken);
    const appleUserId = `apple:${tokenInfo.sub}`;
    const normalizedEmail =
      tokenInfo.email?.trim().toLowerCase() ?? `apple-${tokenInfo.sub}@appleid.pulseboard.local`;

    await ensureIndexes();
    const { users } = await getCollections();
    const existing = await users.findOne(
      { $or: [{ id: appleUserId }, { email: normalizedEmail }] },
      { projection: { _id: 0 } }
    );
    if (existing) {
      return res.status(200).json({ token: createToken(existing.id), user: publicUser(existing) });
    }

    const now = new Date().toISOString();
    const user = {
      id: appleUserId,
      name: typeof fullName === "string" && fullName.trim() ? fullName.trim() : "Apple User",
      email: normalizedEmail,
      passwordHash: "",
      dateOfBirth: "",
      gender: "",
      height: "",
      weight: "",
      onboardingComplete: false,
      createdAt: now,
      updatedAt: now
    };

    await users.insertOne(user);
    return res.status(200).json({ token: createToken(user.id), user: publicUser(user) });
  } catch (error) {
    return res.status(401).json({
      error: error instanceof Error ? error.message : "Apple login failed."
    });
  }
}
