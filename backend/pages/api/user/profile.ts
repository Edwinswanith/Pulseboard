import type { NextApiRequest, NextApiResponse } from "next";
import { applyCors } from "../../../lib/cors";
import { getCollections, getUserById, publicUser, requireUserId } from "../../../lib/store";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (applyCors(req, res)) return;
  const userId = requireUserId(req.headers.authorization);
  if (!userId) return res.status(401).json({ error: "Unauthorized" });

  const user = await getUserById(userId);
  if (!user) return res.status(404).json({ error: "User not found." });

  if (req.method === "GET") {
    return res.status(200).json(publicUser(user));
  }

  if (req.method === "PUT") {
    const onboardingComplete =
      req.body?.onboardingComplete === true || user.onboardingComplete === true;
    const nextUser = {
      ...user,
      name: req.body?.name ?? user.name,
      dateOfBirth: req.body?.dateOfBirth ?? user.dateOfBirth,
      gender: req.body?.gender ?? user.gender,
      height: req.body?.height ?? user.height,
      weight: req.body?.weight ?? user.weight,
      onboardingComplete,
      id: user.id,
      email: user.email,
      passwordHash: user.passwordHash,
      updatedAt: new Date().toISOString()
    };
    const { users } = await getCollections();
    await users.updateOne({ id: user.id }, { $set: nextUser });
    return res.status(200).json(publicUser(nextUser));
  }

  if (req.method === "DELETE") {
    const { users, healthSummaries, deviceConnections, dayReports } = await getCollections();
    await Promise.all([
      users.deleteOne({ id: user.id }),
      healthSummaries.deleteMany({ userId: user.id }),
      deviceConnections.deleteMany({ userId: user.id }),
      dayReports.deleteMany({ userId: user.id })
    ]);
    return res.status(200).json({ deleted: true });
  }

  return res.status(405).end();
}
