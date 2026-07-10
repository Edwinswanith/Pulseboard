import type { NextApiRequest, NextApiResponse } from "next";
import { applyCors } from "../../../lib/cors";
import { createToken, ensureIndexes, getCollections, publicUser } from "../../../lib/store";

type GoogleTokenInfo = {
  aud?: string;
  email?: string;
  email_verified?: "true" | "false" | boolean;
  name?: string;
  given_name?: string;
};

const googleClientIds = [
  process.env.GOOGLE_IOS_CLIENT_ID,
  process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID
]
  .map((value) => value?.trim())
  .filter(Boolean);

async function verifyGoogleIdToken(idToken: string): Promise<GoogleTokenInfo> {
  if (!googleClientIds.length) {
    throw new Error("Google login is not configured on the server.");
  }

  const response = await fetch(
    `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(idToken)}`
  );
  if (!response.ok) {
    throw new Error("Google login token is invalid.");
  }

  const tokenInfo = (await response.json()) as GoogleTokenInfo;
  if (!tokenInfo.aud || !googleClientIds.includes(tokenInfo.aud)) {
    throw new Error("Google login token was issued for a different app.");
  }
  if (!tokenInfo.email || tokenInfo.email_verified === false || tokenInfo.email_verified === "false") {
    throw new Error("Google account email is not verified.");
  }

  return tokenInfo;
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (applyCors(req, res)) return;
  if (req.method !== "POST") return res.status(405).end();

  const { idToken } = req.body ?? {};
  if (!idToken || typeof idToken !== "string") {
    return res.status(400).json({ error: "Google ID token is required." });
  }

  try {
    const tokenInfo = await verifyGoogleIdToken(idToken);
    const normalizedEmail = String(tokenInfo.email).trim().toLowerCase();

    await ensureIndexes();
    const { users } = await getCollections();
    const existing = await users.findOne({ email: normalizedEmail }, { projection: { _id: 0 } });
    if (existing) {
      return res.status(200).json({ token: createToken(existing.id), user: publicUser(existing) });
    }

    const now = new Date().toISOString();
    const user = {
      id: crypto.randomUUID(),
      name: tokenInfo.name ?? tokenInfo.given_name ?? "",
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
      error: error instanceof Error ? error.message : "Google login failed."
    });
  }
}
