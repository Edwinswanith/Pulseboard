import type { NextApiRequest, NextApiResponse } from "next";
import crypto from "crypto";
import { applyCors } from "../../../lib/cors";
import { upsertDayReportFromSummary } from "../../../lib/dayReports";
import { ensureUser, getCollections, requireUserId } from "../../../lib/store";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (applyCors(req, res)) return;
  if (req.method !== "POST") return res.status(405).end();
  const userId = requireUserId(req.headers.authorization);
  if (!userId) return res.status(401).json({ error: "Unauthorized" });
  await ensureUser(userId);
  const { healthSummaries, deviceConnections } = await getCollections();
  const syncedAt = new Date().toISOString();
  const { heartRateSamples: _heartRateSamples, activities: _activities, ...summaryFields } = req.body ?? {};
  const date =
    typeof summaryFields.date === "string" && summaryFields.date
      ? summaryFields.date
      : syncedAt.slice(0, 10);
  const summary = {
    id: `${userId}-${date}`,
    userId,
    ...summaryFields,
    date,
    syncedAt
  };
  await healthSummaries.updateOne({ userId, date }, { $set: summary }, { upsert: true });
  await upsertDayReportFromSummary(userId, {
    ...summary,
    heartRateSamples: req.body?.heartRateSamples,
    activities: req.body?.activities
  });
  await deviceConnections.updateOne(
    { userId },
    {
      $set: {
      id: crypto.randomUUID(),
      userId,
      platform: req.headers["x-platform"]?.toString() ?? "unknown",
      sourceName: summary.source ?? "Demo Mode",
      permissionStatus: summary.source === "Demo Mode" ? "demo" : "granted",
      lastSyncAt: syncedAt
      }
    },
    { upsert: true }
  );
  return res.status(200).json(summary);
}
