# ExpiryWise

ExpiryWise is an Android-first pantry and expiration tracker built with Expo, React Native, TypeScript, and Supabase. It helps one signed-in user manage food inventory, identify items needing attention, and receive local expiration reminders.

## Features

- Supabase email/password registration, login, and persistent sessions.
- Per-user food inventory with create, read, update, and delete operations.
- Dashboard totals and category counts derived from the signed-in user's records.
- Pantry search, category filters, expiration/name/recent sorting, and pull-to-refresh.
- Food validation with Zod and React Hook Form.
- Camera capture and gallery selection from the add-food form.
- Private Supabase Storage uploads; signed image links are created for display.
- Local reminders scheduled on the device and refreshed when food or reminder settings change.
- Expiration status helpers based on local calendar dates.
- Reports with live category totals, six-month additions, and expired-item proxy statistics.

## Technology

- Expo SDK 58, Expo Router, React Native, TypeScript
- Supabase Auth, PostgreSQL, Row Level Security, and Storage
- TanStack Query for backend state; Zustand for pantry filters and sort state
- React Hook Form and Zod
- Expo Camera, Image Picker, Notifications, Secure Store, Image, and Splash Screen
- Jest, jest-expo, and React Native Testing Library
- EAS Build profiles for internal APK and production Android App Bundle

## Prerequisites

- Node.js compatible with the installed Expo SDK
- Expo Go on a physical Android device for development
- A Supabase project
- An EAS account/CLI for cloud Android builds

## Local setup

From the project directory:

```powershell
npm install
Copy-Item .env.example .env
```

`.npmrc` pins legacy peer resolution because this Expo release currently pulls a React DOM peer newer than its pinned React Native version.

Set the project URL and publishable/anon key in `.env`:

```dotenv
EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-publishable-or-anon-key
```

These are public client values protected by RLS. Never place a Supabase service-role key or database password in the app.

Start Expo on the local network or through a tunnel:

```powershell
npm start -- --tunnel
```

Scan the terminal QR code with Expo Go. LAN mode (`npm start -- --host lan`) also works when the phone can reach the computer over Wi-Fi.

## Supabase setup

1. In Supabase SQL Editor, run `supabase/schema.sql` once for a new project.
2. If the schema and grants were already applied, run `supabase/migrations/20261229_private_food_images.sql`. It changes the image bucket to private and restricts reads to the image owner.
3. Configure Supabase Auth email confirmation for the demo. When enabled, users confirm their email before signing in.
4. Create an account in the app. No demo user or seed pantry records are included.

The schema creates `profiles`, `food_items`, and `notification_settings`, owner-only row policies, and a private `food-images` bucket. Images are stored under a folder named for the authenticated user's UUID.

## Run and verify

```powershell
npm run typecheck
npm test
npx expo export --platform android --output-dir dist
```

Tests cover date and expiration boundaries, Zod food/auth validation, a reusable summary component, the dashboard's empty state, and the memoized food-card render count (unchanged item/callback references produce one render rather than a second render).

## Android build (APK)

The `preview` EAS profile creates an installable APK:

```powershell
npx eas-cli@latest login
npx eas-cli@latest init
npx eas-cli@latest build --platform android --profile preview
```

Initial EAS setup associates the app with an EAS project and may update `app.json` with the project ID. Before building, add `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY` as EAS environment variables for the `preview` environment (and `production` if building that profile); otherwise the installed app will open in backend setup mode. The URL and publishable key are client values, but keep them in EAS configuration rather than committing a local `.env`. The build also requires signing credentials managed by EAS. Install and test the resulting APK on Android before claiming a packaged-build result.

## Demonstration flow

1. Register, confirm email if configured, and sign in.
2. Add food with quantity, category, dates, and storage location.
3. Capture a photo or choose one from the gallery; verify the preview and saved item.
4. Search/filter/sort the Pantry and open an item to edit or delete.
5. Enable reminders and allow notification permission; adjust the lead time and verify the scheduled reminder.
6. Review Dashboard and Reports after inventory changes.
7. Test denied camera/notification permission and confirm the app explains the next step.

See [PRESENTATION_SCRIPT.md](./PRESENTATION_SCRIPT.md) for a timed video narration and [FINAL_CHECKLIST.md](./FINAL_CHECKLIST.md) for the rubric completion and remaining evidence checklist.

## Performance and known limits

- Food cards are memoized; Pantry uses a virtualized `FlatList` with bounded rendering.
- TanStack Query caches food data and mutation success invalidates the shared pantry query.
- Monthly activity derives from `created_at`; “potential waste” counts expired items, not confirmed disposal events.
- Local notifications run on this device. They are not server push notifications.
- Screenshot evidence, a real Android APK, and physical-device permission/build verification remain to be collected.
