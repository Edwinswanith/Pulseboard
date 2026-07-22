import React from "react";
import { LegalDocumentLayout } from "./LegalDocumentLayout";

export function PrivacyPolicyScreen() {
  return (
    <LegalDocumentLayout
      title="Privacy Policy"
      updatedAt="July 10, 2026"
      intro="Pulseboard (Healthy) is a wellness dashboard. This policy explains what we collect, how we use it, and your choices. It is not legal advice."
      sections={[
        {
          heading: "What we collect",
          body: "Account details you provide (such as email), profile fields from onboarding, and health summaries you choose to sync (for example heart rate, steps, calories, and distance). On web we may also collect basic technical logs needed to run the service."
        },
        {
          heading: "How we use data",
          body: "We use your data to authenticate you, show your dashboard, sync health summaries you authorize, and keep the product working. We do not sell personal data. We do not use health data for advertising."
        },
        {
          heading: "Health data sources",
          body: "On mobile, health metrics come from platform sources you connect (such as Apple Health or Health Connect). On web, demo or synced summaries may be shown depending on your session. We only request the permissions needed for the metrics we display."
        },
        {
          heading: "Storage and retention",
          body: "Account and synced summaries are stored in our backend database. You can delete your account from the Profile screen. When you delete your account, we remove your account profile and synced health summaries from the backend."
        },
        {
          heading: "Your choices",
          body: "You can stop syncing health data, update profile fields, or delete your account in the app. Revoking platform health permissions in your device settings will stop new reads from that source."
        },
        {
          heading: "Contact",
          body: "Questions about this policy: support@pulseboard.app."
        }
      ]}
    />
  );
}
