import { ensureDemoDayReports } from "./dayReports";
import { StoredUser, ensureIndexes, getCollections, hashPassword, publicUser } from "./store";

export const DEMO_USER_ID = "vicky-user";
export const DEMO_USER_EMAIL = "vicky@gmail.com";
export const DEMO_USER_PASSWORD = "password123";

const demoProfile = {
  name: "Vicky",
  dateOfBirth: "1990-01-01",
  gender: "Male",
  height: "175 cm",
  weight: "72 kg",
  onboardingComplete: true
};

export function isDemoUser(userId: string) {
  return userId === DEMO_USER_ID;
}

export async function ensureDemoUserAccount(): Promise<StoredUser> {
  await ensureIndexes();
  const { users } = await getCollections();
  const existing = await users.findOne({ id: DEMO_USER_ID }, { projection: { _id: 0 } });
  if (existing) {
    if (!existing.onboardingComplete) {
      await users.updateOne(
        { id: DEMO_USER_ID },
        {
          $set: {
            ...demoProfile,
            updatedAt: new Date().toISOString()
          }
        }
      );
      return (await users.findOne({ id: DEMO_USER_ID }, { projection: { _id: 0 } })) as StoredUser;
    }
    return existing;
  }

  const now = new Date().toISOString();
  const user: StoredUser = {
    id: DEMO_USER_ID,
    email: DEMO_USER_EMAIL,
    passwordHash: hashPassword(DEMO_USER_PASSWORD),
    createdAt: now,
    updatedAt: now,
    ...demoProfile
  };
  await users.insertOne(user);
  return user;
}

export async function seedDemoUserData() {
  await ensureDemoDayReports(DEMO_USER_ID, 30);
}

export { publicUser };
