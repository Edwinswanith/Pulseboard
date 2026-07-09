import type { NextApiRequest, NextApiResponse } from "next";
import { applyCors } from "../../../lib/cors";
import { getCollections, requireUserId } from "../../../lib/store";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (applyCors(req, res)) return;
  if (req.method !== "GET") return res.status(405).end();
  const userId = requireUserId(req.headers.authorization);
  if (!userId) return res.status(401).json({ error: "Unauthorized" });

  const rangeParam = String(req.query.range ?? "7d");
  const range =
    rangeParam === "90d" ? 90 : rangeParam === "30d" ? 30 : rangeParam === "today" ? 1 : 7;
  const { dayReports } = await getCollections();
  const items = await dayReports
    .find({ userId }, { projection: { _id: 0 } })
    .sort({ date: -1 })
    .limit(range)
    .toArray();

  return res.status(200).json(
    items.map(({ heartRateSamples: _samples, activities: _activities, ...summary }) => summary)
  );
}
