import crypto from "crypto";
import { Collection, MongoClient } from "mongodb";

export type StoredUser = {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  dateOfBirth: string;
  gender: string;
  height: string;
  weight: string;
  onboardingComplete?: boolean;
  createdAt: string;
  updatedAt: string;
};

export type StoredHealthSummary = {
  id: string;
  userId: string;
  date: string;
  heartRateLatest: number;
  heartRateMin: number;
  heartRateMax: number;
  heartRateAvg: number;
  steps: number;
  activeCalories: number;
  distance: number;
  oxygenSaturation?: number;
  sleepHours?: number;
  respiratoryRate?: number;
  source: string;
  syncedAt: string;
};

export type StoredDeviceConnection = {
  id: string;
  userId: string;
  platform: string;
  sourceName: string;
  permissionStatus: string;
  lastSyncAt?: string;
};

export type StoredHeartRateSample = {
  time: string;
  bpm: number;
};

export type StoredActivityEntry = {
  id: string;
  title: string;
  time: string;
  durationMin: number;
  distanceKm?: number;
  calories?: number;
};

export type StoredDayReport = {
  id: string;
  userId: string;
  date: string;
  heartRateLatest: number;
  heartRateMin: number;
  heartRateMax: number;
  heartRateAvg: number;
  steps: number;
  activeCalories: number;
  distance: number;
  oxygenSaturation?: number;
  sleepHours?: number;
  respiratoryRate?: number;
  source: string;
  heartRateSamples: StoredHeartRateSample[];
  activities: StoredActivityEntry[];
  syncedAt: string;
};

type Collections = {
  users: Collection<StoredUser & { _id?: unknown }>;
  healthSummaries: Collection<StoredHealthSummary & { _id?: unknown }>;
  deviceConnections: Collection<StoredDeviceConnection & { _id?: unknown }>;
  dayReports: Collection<StoredDayReport & { _id?: unknown }>;
};

const secret = process.env.AUTH_SECRET ?? "local-dev-secret";
const uri = process.env.MONGODB_URI;
const dbName = process.env.MONGODB_DB ?? "heartrate_app";

let clientPromise: Promise<MongoClient> | undefined;

async function getClient() {
  if (!uri) {
    throw new Error("MONGODB_URI is not configured.");
  }
  clientPromise ??= new MongoClient(uri).connect();
  return clientPromise;
}

async function getDb() {
  return (await getClient()).db(dbName);
}

export async function getCollections(): Promise<Collections> {
  const db = await getDb();
  return {
    users: db.collection<StoredUser>("users"),
    healthSummaries: db.collection<StoredHealthSummary>("health_summaries"),
    deviceConnections: db.collection<StoredDeviceConnection>("device_connections"),
    dayReports: db.collection<StoredDayReport>("day_reports")
  };
}

export async function ensureIndexes() {
  const { users, healthSummaries, deviceConnections, dayReports } = await getCollections();
  await Promise.all([
    users.createIndex({ email: 1 }, { unique: true }),
    healthSummaries.createIndex({ userId: 1, date: -1, syncedAt: -1 }),
    deviceConnections.createIndex({ userId: 1 }, { unique: true }),
    dayReports.createIndex({ userId: 1, date: -1 }, { unique: true })
  ]);
}

export function resolveOnboardingComplete(user: StoredUser) {
  if (user.onboardingComplete === true) return true;
  return Boolean(user.name?.trim() && user.height?.trim() && user.weight?.trim());
}

export function publicUser(user: StoredUser) {
  const { passwordHash: _passwordHash, _id: _mongoId, ...safeUser } = user as StoredUser & { _id?: unknown };
  return {
    ...safeUser,
    onboardingComplete: resolveOnboardingComplete(user)
  };
}

function withoutMongoId<T extends { _id?: unknown }>(document: T | null): Omit<T, "_id"> | null {
  if (!document) return null;
  const { _id: _mongoId, ...rest } = document;
  return rest;
}

import { verifyToken as verifyJwtToken } from "./jwt";

export function hashPassword(password: string) {
  return crypto.createHash("sha256").update(`${secret}:${password}`).digest("hex");
}

export { createToken } from "./jwt";

export function verifyToken(header?: string) {
  return verifyJwtToken(header);
}

export function requireUserId(header?: string) {
  return verifyToken(header);
}

export async function getUserById(userId: string) {
  await ensureIndexes();
  const { users } = await getCollections();
  return withoutMongoId(await users.findOne({ id: userId }));
}

export async function ensureUser(userId: string) {
  const user = await getUserById(userId);
  if (!user) {
    throw new Error(`User not found: ${userId}`);
  }
  return user;
}
