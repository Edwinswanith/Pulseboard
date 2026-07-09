Build a simple cross-platform health activity dashboard app using React Native with support for Android, iOS, and Web. The app must be architected cleanly with a shared UI and platform-specific health data integrations for all three platforms.

Product goal:
Create a simple health dashboard app where users complete onboarding, connect a health data source, and view basic body activity and heart-rate data. Do not overbuild. This is not a medical diagnosis app, not a fitness coaching app, and not a smartwatch control app. It only displays user profile, latest heart rate, steps, calories, distance, activity summary, and sync status.

Tech stack:
Frontend: React Native with Expo or React Native CLI, must support Android, iOS, and Web.
Backend: Next.js API routes.
Database: PostgreSQL, Supabase, Firebase, or Prisma-supported database.
Auth: simple email/password or OTP-based auth.
State management: Zustand or Redux Toolkit.
UI: clean mobile-first responsive design, suitable for Android, iOS, and Web.
Charts: simple line/bar chart for heart rate and steps history.

Important architecture rule:
The UI must be shared across Android, iOS, and Web, but health-data integration must be platform-specific.

Platform behavior:

1. Android:
   Use Google Health Connect integration to read health data where possible:

* Heart rate
* Steps
* Active calories
* Distance
* Exercise/activity records

If Health Connect is unavailable, show mock/demo health data with a clear "Demo Mode" label for testing.

2. iOS:
   Use Apple HealthKit integration to read health data where possible:

* Heart rate
* Steps
* Active calories
* Distance
* Workout/activity records

The iOS data flow is:
Apple Watch → Apple Health on iPhone → HealthKit → React Native iOS app → backend sync.

If HealthKit is unavailable or permissions are denied, show mock/demo health data with a clear "Demo Mode" label for testing. Do not crash.

3. Web:
   Web cannot directly access Apple HealthKit or Android Health Connect. Web must only show synced data from the backend or demo data. Build web as a dashboard view.

4. Apple Watch:
   Do not build a watchOS app in V1. The iOS app reads Apple Watch data through HealthKit on the paired iPhone. Do not use BLE for Apple Watch.

5. Smart band:
   Do not implement generic smart band support in V1. Add a placeholder architecture for future BLE support only for selected devices that expose standard Bluetooth Heart Rate Service.

Required app screens:

1. Splash screen
2. Login screen
3. Register screen
4. Onboarding profile screen:

   * name
   * age/date of birth
   * gender
   * height
   * weight
5. Connect Health screen:

   * Android: Connect Health Connect
   * iOS: Connect Apple Health
   * Web: Show "Web dashboard uses synced data"
6. Home dashboard:

   * latest heart rate
   * today steps
   * active calories
   * distance
   * last sync time
   * connected source
7. Activity history:

   * today
   * 7 days
   * 30 days
8. Heart rate history chart
9. Profile screen
10. Settings screen:

* permissions status
* sync now
* logout
* demo mode toggle

Backend requirements:
Create Next.js backend APIs:

* POST /api/auth/register
* POST /api/auth/login
* GET /api/user/profile
* PUT /api/user/profile
* POST /api/health/sync
* GET /api/health/today
* GET /api/health/history?range=7d
* GET /api/health/history?range=30d
* GET /api/device/status

Data model:
User:

* id
* name
* email
* age/dateOfBirth
* gender
* height
* weight
* createdAt
* updatedAt

HealthSummary:

* id
* userId
* date
* heartRateLatest
* heartRateMin
* heartRateMax
* heartRateAvg
* steps
* activeCalories
* distance
* source
* syncedAt

DeviceConnection:

* id
* userId
* platform
* sourceName
* permissionStatus
* lastSyncAt

Frontend architecture:
Create a health provider abstraction:

* healthProvider/index.ts
* healthProvider/androidHealthConnect.ts
* healthProvider/iosHealthKit.ts
* healthProvider/webDemoHealth.ts
* healthProvider/types.ts

The UI should never directly call HealthKit or Health Connect. It should call a common interface like:

* requestPermissions()
* getPermissionStatus()
* getTodaySummary()
* getHeartRateHistory()
* syncToBackend()

This abstraction keeps platform health integrations swappable while the shared UI stays unchanged.

For Android testing:
If Health Connect is available, request permissions and read real data. If not available or permission denied, fall back to demo mode and show a clear message. Do not crash.

For iOS testing:
If HealthKit is available, request permissions and read real data. If not available or permission denied, fall back to demo mode and show a clear message. Do not crash. iOS builds require macOS with Xcode.

For Web testing:
Use demo data or backend synced data. Do not try to access native health APIs from browser.

UI requirements:
Design should be modern, clean, and simple:

* card-based dashboard
* large heart rate card
* small activity cards for steps, calories, distance
* clean onboarding form
* permission status card
* responsive web layout
* mobile-first design
* no medical claims
* no confusing smartwatch pairing UI

Important copy:
Use "Connect Health Data" instead of "Pair Watch."
Use "Apple Watch data is read through Apple Health" for iOS.
Use "Android data is read through Health Connect" for Android.
Use "Web shows synced health dashboard only" for Web.

Testing requirements:
Add test/demo mode so the app can be tested on:

* Android device
* iOS device or simulator (requires macOS + Xcode)
* Web browser

The app should run with:

* npm install
* npm run dev:web
* npm run android
* npm run ios
* npm run backend

Acceptance criteria:

1. App runs on Android.
2. App runs on iOS.
3. App runs on Web.
4. User can register/login.
5. User can complete onboarding.
6. User can view dashboard using demo data, Health Connect data (Android), or HealthKit data (iOS).
7. User can sync health summary to backend.
8. Web dashboard can display backend/demo health summary.
9. iOS HealthKit integration is implemented via the health provider abstraction.
10. No direct Apple Watch BLE pairing is implemented.
11. No watchOS app is implemented in V1.
12. Project structure is clean and easy to extend.

Do not overengineer. Build a simple working MVP first. The main goal is to validate the user flow and dashboard on Android, iOS, and Web, with real HealthKit and Health Connect integrations where permissions are granted and demo mode as a safe fallback everywhere else.
