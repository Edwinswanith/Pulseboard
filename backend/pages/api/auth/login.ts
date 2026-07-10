import type { NextApiRequest, NextApiResponse } from "next";
import { applyCors } from "../../../lib/cors";
import {
  DEMO_USER_EMAIL,
  DEMO_USER_PASSWORD,
  ensureDemoUserAccount,
  publicUser,
  seedDemoUserData
} from "../../../lib/demoUser";
import { createToken, ensureIndexes, getCollections, hashPassword } from "../../../lib/store";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (applyCors(req, res)) return;
  if (req.method !== "POST") return res.status(405).end();
  const { email, password } = req.body ?? {};
  if (!email || !password) return res.status(400).json({ error: "Email and password are required." });

  const normalizedEmail = String(email).trim().toLowerCase();

  if (normalizedEmail === DEMO_USER_EMAIL && password === DEMO_USER_PASSWORD) {
    await ensureIndexes();
    const user = await ensureDemoUserAccount();
    await seedDemoUserData();
    return res.status(200).json({ token: createToken(user.id), user: publicUser(user) });
  }

  await ensureIndexes();
  const { users } = await getCollections();
  const user = await users.findOne({ email: normalizedEmail }, { projection: { _id: 0 } });
  if (!user || user.passwordHash !== hashPassword(password)) {
    return res.status(401).json({ error: "Invalid email or password." });
  }

  return res.status(200).json({ token: createToken(user.id), user: publicUser(user) });
}
