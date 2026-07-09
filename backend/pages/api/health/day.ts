import type { NextApiRequest, NextApiResponse } from "next";
import { applyCors } from "../../../lib/cors";
import { getCollections, requireUserId } from "../../../lib/store";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (applyCors(req, res)) return;
  if (req.method !== "GET") return res.status(405).end();
  const userId = requireUserId(req.headers.authorization);
  if (!userId) return res.status(401).json({ error: "Unauthorized" });

  const date = String(req.query.date ?? "");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return res.status(400).json({ error: "A valid YYYY-MM-DD date is required." });
  }

  const { dayReports } = await getCollections();
  const report = await dayReports.findOne({ userId, date }, { projection: { _id: 0 } });
  if (!report) return res.status(404).json({ error: "No report for this day." });
  return res.status(200).json(report);
}
