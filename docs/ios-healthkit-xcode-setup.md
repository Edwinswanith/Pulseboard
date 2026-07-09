#  iOS HealthKit + Xcode Setup Guide

This guide covers the steps to build and run the Health Activity Dashboard on a physical iPhone with real Apple Health / Apple Watch data.

> **Important:** Xcode only runs on macOS. You cannot complete this workflow on Linux or Windows without a Mac (or a cloud Mac / EAS Build).

---

## What the repo already has

The JavaScript side is ready:

- `IosHealthKitProvider` (`src/services/health/iosHealthKit.ts`) requests HealthKit permissions and reads heart rate, steps, calories, distance, SpO2, sleep, and workouts via `@kingstinct/react-native-healthkit`.
- `app.json` already includes privacy strings for HealthKit.
- `expo-dev-client` is configured, so this requires a **custom dev build** — **Expo Go will not work**.

### Data flow (Apple Watch)

```
Apple Watch → Apple Health on iPhone → HealthKit → React Native iOS app → backend sync
```

There is no watchOS app and no BLE pairing in V1. That is intentional.

---

## Gaps to fix before opening Xcode

These items must be done on a Mac **before** you open Xcode:


| Item                                           | Status                                                |
| ---------------------------------------------- | ----------------------------------------------------- |
| `ios/` native project generated                | Not yet — run prebuild                                |
| Expo config plugin for HealthKit in `app.json` | Add the plugin (see below)                            |
| `react-native-nitro-modules` peer dependency   | Install (required by kingstinct v8)                   |
| `@kingstinct/react-native-healthkit` installed | Listed as `optionalDependencies` — ensure it installs |


---

## Step 0: Fix project config (on Mac, before Xcode)

Run in the project root:

```bash
npm install
npm install @kingstinct/react-native-healthkit react-native-nitro-modules
```

Add the Expo plugin to `app.json` (auto-adds HealthKit entitlement during prebuild):

```json
{
  "expo": {
    "plugins": [
      [
        "@kingstinct/react-native-healthkit",
        {
          "NSHealthShareUsageDescription": "Health Activity Dashboard reads heart rate and activity data from Apple Health to show your dashboard.",
          "NSHealthUpdateUsageDescription": "Health Activity Dashboard can sync your selected health summary with your dashboard account."
        }
      ]
    ]
  }
}
```

Generate the native iOS project:

```bash
npx expo prebuild --platform ios
```

Or let it happen automatically:

```bash
npm run ios
```

This creates the `ios/` folder and runs `pod install`.

---

## Step 1: Open the correct file in Xcode

```bash
open ios/*.xcworkspace
```

Open the `**.xcworkspace**`, not `.xcodeproj`. Opening the wrong file causes CocoaPods / HealthKit native code to fail to link.

---

## Step 2: Signing (required)

In Xcode:

1. Click the **project** (blue icon) in the left sidebar.
2. Select the **app target** (not the Pods target).
3. Go to **Signing & Capabilities**.
4. Check **Automatically manage signing**.
5. Pick your **Team** (Apple ID / Developer account).
6. Set a unique **Bundle Identifier**.

Current bundle ID: `com.example.healthactivitydashboard`

Apple may reject generic `com.example.`* for real device signing. Use something you own, e.g. `com.yourname.healthdashboard`.

Fix Team + Bundle ID before touching HealthKit if signing shows errors.

---

## Step 3: Enable HealthKit capability in Xcode

Still under **Signing & Capabilities** for your app target:

1. Click **+ Capability**.
2. Add **HealthKit**.

HealthKit should appear with no red errors.

Verify these files contain the right values (from the Expo plugin or manual check):

- `ios/<YourApp>/<YourApp>.entitlements` — should contain `com.apple.developer.healthkit`
- `ios/<YourApp>/Info.plist` — should contain:
  - `NSHealthShareUsageDescription`
  - `NSHealthUpdateUsageDescription`

Without the HealthKit capability, the app can crash when calling HealthKit APIs.

---

## Step 4: Apple Developer Portal (real device / TestFlight / App Store)

For a real iPhone or distribution builds:

1. Go to [Apple Developer Identifiers](https://developer.apple.com/account/resources/identifiers/list).
2. Open your App ID (same bundle identifier as Xcode).
3. Enable **HealthKit**.
4. Save.
5. Back in Xcode: **Product → Clean Build Folder**, then rebuild.

Without portal HealthKit enabled, you often get provisioning / profile errors even if Xcode looks fine locally.

---

## Step 5: Choose the right run destination


| Destination         | HealthKit reality                                                                 |
| ------------------- | --------------------------------------------------------------------------------- |
| **Physical iPhone** | Best. Real Apple Watch data flows: Watch → iPhone Health app → your app           |
| **iOS Simulator**   | Basic HealthKit testing with manually added Health data. No real Apple Watch data |


For Apple Watch validation, use a **physical iPhone paired with Apple Watch**.

Select your iPhone in the Xcode toolbar and trust the computer on the phone if prompted.

---

## Step 6: Build and run

In Xcode:

- **Product → Run** (or `Cmd + R`)

Or from terminal:

```bash
npm run ios
```

First native build can take several minutes.

**Do not use Expo Go.** After the native app installs, start Metro if needed:

```bash
npm start
```

---

## Step 7: Test the HealthKit flow in the app

1. Register / login.
2. Complete onboarding.
3. Go to **Connect Device**.
4. Tap connect — `healthProvider.requestPermissions()` runs.
5. iOS shows the Apple Health permission sheet.
6. Grant read access for: heart rate, steps, active energy, distance, oxygen saturation, respiratory rate, sleep, workouts.
7. Dashboard should show real data instead of Demo Mode.

If permissions are denied or HealthKit is unavailable, the app falls back to demo data and does not crash.

---

## Step 8: Backend URL for a physical phone

`localhost:3001` on the phone points to the phone itself, not your dev machine.

Set `.env` to something the phone can reach:

```bash
EXPO_PUBLIC_API_URL=http://<your-mac-lan-ip>:3001
```

Or use a dev tunnel URL (see `.env.example`).

Run the backend on your Mac:

```bash
npm run backend
```

Rebuild or restart Metro after changing `.env`.

---

## Common failures


| Symptom                            | Likely cause                                                                   |
| ---------------------------------- | ------------------------------------------------------------------------------ |
| Stuck in Demo Mode                 | Native module not linked, permissions denied, or running in Expo Go            |
| Signing error mentioning HealthKit | App ID in Developer Portal missing HealthKit                                   |
| Build fails on pods                | Opened `.xcodeproj` instead of `.xcworkspace`, or need `cd ios && pod install` |
| `react-native-healthkit` not found | Optional dep not installed; run full `npm install` on Mac                      |
| Backend sync fails on phone        | `EXPO_PUBLIC_API_URL` still pointing to localhost                              |
| No watch data                      | Testing on simulator, or Watch not paired / synced to iPhone Health app        |


---

## Minimum checklist

- Mac with Xcode 15+ installed
- `npm install` + `react-native-nitro-modules` installed
- `@kingstinct/react-native-healthkit` Expo plugin added to `app.json`
- `npx expo prebuild --platform ios` or `npm run ios`
- Open `ios/*.xcworkspace`
- Set Team + real Bundle ID
- Add **HealthKit** capability
- Enable HealthKit on App ID in Developer Portal
- Run on **physical iPhone** (paired with Apple Watch for real data)
- Grant Health permissions on Connect screen
- Point `EXPO_PUBLIC_API_URL` to a reachable backend URL

---

## Related files

- `app.json` — bundle ID, Info.plist privacy strings
- `src/services/health/iosHealthKit.ts` — permission request + provider
- `src/services/health/iosHealthKitReads.ts` — HealthKit queries
- `src/screens/ConnectDeviceScreen.tsx` — connect UI flow
- `package.json` — `expo-dev-client`, optional HealthKit dependency

