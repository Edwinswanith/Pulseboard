import type { NextApiRequest, NextApiResponse } from "next";
import { applyCors } from "../../../lib/cors";
import { getCollections, requireUserId } from "../../../lib/store";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (applyCors(req, res)) return;
  if (req.method !== "GET") return res.status(405).end();
  const userId = requireUserId(req.headers.authorization);
  if (!userId) return res.status(401).json({ error: "Unauthorized" });

  const today = new Date().toISOString().slice(0, 10);
  const { healthSummaries, dayReports } = await getCollections();
  const latest = await healthSummaries.findOne(
    { userId, date: today },
    { projection: { _id: 0 }, sort: { syncedAt: -1 } }
  );
  if (latest) return res.status(200).json(latest);

  const report = await dayReports.findOne({ userId, date: today }, { projection: { _id: 0 } });
  if (!report) return res.status(200).json(null);

  const { heartRateSamples: _samples, activities: _activities, ...summary } = report;
  return res.status(200).json(summary);
}
