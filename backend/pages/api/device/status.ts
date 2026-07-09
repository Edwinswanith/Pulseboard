import type { NextApiRequest, NextApiResponse } from "next";
import { applyCors } from "../../../lib/cors";
import { getCollections, requireUserId } from "../../../lib/store";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (applyCors(req, res)) return;
  if (req.method !== "GET") return res.status(405).end();
  const userId = requireUserId(req.headers.authorization);
  if (!userId) return res.status(401).json({ error: "Unauthorized" });
  const { deviceConnections } = await getCollections();
  const status = await deviceConnections.findOne({ userId }, { projection: { _id: 0 } });
  return res.status(200).json(status ?? {
    platform: "web",
    sourceName: "Demo Mode",
    permissionStatus: "demo",
    lastSyncAt: undefined
  });
}
