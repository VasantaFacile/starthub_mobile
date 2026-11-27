# Startup Hub Mobile

React Native (Expo SDK 58) · TypeScript · NativeWind · React Navigation · TanStack React Query · Redux Toolkit · Axios

## Run
```bash
npm install
cp .env.example .env
npx expo start -c      # scan the QR code with Expo Go, or press a / i / w
```
Expo Go must support SDK 58. If it does not, or for Face ID on iOS, use a development build
(`npx expo run:android` or `eas build --profile development`).

## Build an APK
Cloud build (no Android Studio needed, free Expo account):
```bash
npx eas-cli@latest login
npm run build:apk
```
The `preview` profile in `eas.json` builds an installable APK with **dummy data**. Set
`EXPO_PUBLIC_USE_MOCK` there to `false` for the real API (`.env` is not used by cloud builds).
`production` builds an app bundle for the Play Store and uses the real API.

Local build (Android Studio, SDK and JDK required), in Windows Command Prompt:
```bat
npx expo prebuild -p android --clean
cd android
gradlew assembleRelease
```
APK: `android/app/build/outputs/apk/release/app-release.apk`. It is signed with a debug key: testing only.

Icons and splash image are in `assets/`; splash settings are in `app.json`.

## Demo accounts (dummy mode)
Password `Demo@1234`: `employee@example.com`, `manager@example.com`, `hr@example.com`, `admin@example.com`.
All data is fictional, lives in memory and resets when the app reloads.

## Roles
| Feature | Employee | Manager | HR | Admin |
|---|---|---|---|---|
| Leave, payslips, attendance, expenses, profile, directory | ✓ | ✓ | ✓ | ✓ |
| Approve leave and expenses (never own) | | team | all | all |
| Team today | | team | all | all |
| Post announcements | | | ✓ | ✓ |
| Activate / deactivate employees | | | | ✓ |

## Structure
```
src/
  app/          App, providers, store, navigation
  core/         api (client, endpoints, mock), query, storage, theme, utils, types
  components/   ui (reusable), layout (Screen, ProtectedScreen, HeaderActions)
  features/     one folder per feature: screens, hooks, api, types
```
- Server data: React Query. Session and preferences: Redux Toolkit.
- Every signed-in screen uses `ProtectedScreen` (session + permission check, pull to refresh).
- Colours: `src/core/theme/palette.js`. Permissions: `src/features/auth/permissions.ts`.

## App lock
- After a password sign in the user creates a 6-digit PIN, then can enable biometrics. Required for manager, HR and admin; employees may skip.
- Locks on a fresh start and when returning after the auto-lock time (immediately, 1 minute default, 5 minutes). Share sheets we open get up to 2 minutes.
- 5 wrong PINs, or "Forgot PIN", signs the user out. Signing out removes the PIN.
- Only a salted hash is stored, in the Keychain / Keystore. Failed attempts survive restarts.
- Content is hidden in the recent-apps preview (can be switched off in Settings). On Android this also blocks screenshots.
- Rules live in `src/features/security/policy.ts`.
- Limits: this protects the app on the device only. Newly enrolled fingerprints or faces on the phone are accepted.
  Face ID needs a development build (it does not work in Expo Go).

### Check on a real phone
1. Set a PIN, enable biometrics, close and reopen the app.
2. Background it for more than 1 minute, then for a few seconds.
3. Lock the phone and unlock it again.
4. Leave a pop-up form open, background the app and return: the lock must cover it.
5. Share a payslip PDF and return.
6. Open the recent-apps view: salary data must not be visible.

## Connecting the real API
1. In `.env` set `EXPO_PUBLIC_USE_MOCK=false`, then restart with `npx expo start -c`.
   Base URL: `https://starthubapi-dev.azurewebsites.net/`.
2. Edit `src/core/api/endpoints.ts`. **The paths are assumptions**, not taken from your backend.
3. If response shapes or field names differ, map them in the feature's `api.ts` / `hooks.ts`.
   The expected shapes are the TypeScript interfaces there, and `core/api/mock/handlers.ts` is a working reference.
4. Auth expects `POST login` → `{ accessToken, refreshToken, user }`, a bearer token on requests,
   and `POST refresh` → `{ accessToken, refreshToken }` after a 401.
5. Errors are read from `{ "message": "..." }`.
6. The server must enforce permissions; the app only hides what a role cannot use.
7. Remove `core/api/mock/`, its adapter line in `client.ts` and the demo card in `LoginScreen.tsx`.

The browser preview (`w`) needs CORS enabled on the API. It also stores the session in localStorage, so treat it as development only.

## Not included yet
Push notifications (the setting only saves the preference), receipt / document upload, GPS check-in,
profile photo, offline caching, automated tests.
"# starthub_mobile" 
