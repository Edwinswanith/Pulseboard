import type { NextApiRequest, NextApiResponse } from "next";
import { applyCors } from "../../../lib/cors";
import { DEMO_USER_EMAIL } from "../../../lib/demoUser";
import { createToken, ensureIndexes, getCollections, hashPassword, publicUser } from "../../../lib/store";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (applyCors(req, res)) return;
  if (req.method !== "POST") return res.status(405).end();
  const { email, password } = req.body ?? {};
  if (!email || !password) return res.status(400).json({ error: "Email and password are required." });

  await ensureIndexes();
  const { users } = await getCollections();
  const normalizedEmail = String(email).trim().toLowerCase();
  if (normalizedEmail === DEMO_USER_EMAIL) {
    return res.status(400).json({ error: "Use sign in for the demo account." });
  }
  const existing = await users.findOne({ email: normalizedEmail }, { projection: { _id: 0 } });
  if (existing) {
    return res.status(200).json({ token: createToken(existing.id), user: publicUser(existing) });
  }

  const now = new Date().toISOString();
  const user = {
    id: crypto.randomUUID(),
    name: "",
    email: normalizedEmail,
    passwordHash: hashPassword(password),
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
}
