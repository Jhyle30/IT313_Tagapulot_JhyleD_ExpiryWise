# Final Project Requirements Checklist

## Implemented in the project

- [x] Expo Router screens for authentication, Dashboard, Pantry, add/edit/details, Reminders, Reports, and Settings.
- [x] Supabase authentication/session persistence and per-user RLS policies.
- [x] Supabase-backed food CRUD, search, filters, sorting, summary counts, and reports.
- [x] React Hook Form and Zod validation for food and authentication forms.
- [x] Expo Camera capture, gallery selection, image preview, and private Storage upload code.
- [x] Private Storage migration and signed image URLs.
- [x] Local expiration notifications with permission handling, settings, and rescheduling.
- [x] Expiration-date handling, status labels, and remaining-day display.
- [x] Zustand UI filters and TanStack Query server-state synchronization.
- [x] Branded app icon and splash assets; EAS Android APK profile.
- [x] README and technical decisions documentation.
- [x] Presentation script in `PRESENTATION_SCRIPT.md`.

## Verification completed

- [x] `npm run typecheck` passes.
- [x] `npm test` passes: 6 suites, 10 tests.
- [x] `npx expo install --check` reports compatible Expo dependencies.
- [x] `npx expo export --platform android --output-dir dist` succeeds.
- [x] EAS configuration parses as valid JSON.
- [x] Owner reports the app and device-feature flow works in Expo Go after applying the Storage migration.

## Still required before final submission

- [x] EAS CLI authentication is available.
- [ ] Associate the app with an EAS project and add the two `EXPO_PUBLIC_SUPABASE_*` variables to the EAS `preview` environment.
- [ ] Run `npx eas-cli@latest build --platform android --profile preview`.
- [ ] Install the resulting APK on a physical Android device and capture build/install evidence.
- [ ] Capture genuine screenshots of Dashboard, Pantry, food details, camera/gallery, Reminders, and Reports; add them to the README or a project screenshots folder.
- [ ] Record the demo using `PRESENTATION_SCRIPT.md`; make sure the video shows actual app behavior and does not expose credentials.
- [ ] If claiming permission-denied handling in the video, test and record that case explicitly.

## Notes for accurate presentation

- The expired-item count is a **potential-waste proxy**, not a record of food actually discarded.
- The monthly chart uses `created_at` from existing food rows; it is not an immutable event history.
- Local reminders are scheduled on the current device; they are not server push notifications.
- The EAS profile is configured, but a cloud APK is not considered built or tested until the steps above are completed.
- The dependency audit reported moderate transitive `minimatch` advisories in Expo fingerprint tooling. The suggested forced remediation would downgrade Expo across SDK versions, so it was not applied.
