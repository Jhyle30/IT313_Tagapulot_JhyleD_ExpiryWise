# Technical Decisions

## Single-user-per-account model

The app has one user role. Each food and reminder row stores `user_id`, and PostgreSQL RLS compares that value with `auth.uid()`. The mobile app uses only the Supabase publishable/anon key; the service-role key is never embedded.

## Backend state and UI state

TanStack Query owns pantry and reminder settings because these are server records that must be cached and invalidated after mutations. Zustand only owns temporary search, category, and sort preferences, avoiding a second copy of food data.

## Private image storage

Food images are stored in a private bucket under the authenticated user's ID. The database stores the bucket object path. The app creates short-lived signed URLs for image display so pantry photos are not publicly readable.

## Local expiration reminders

Reminders use Expo Notifications on the device so they do not depend on a continuously running server. When food data or reminder preferences change, scheduled ExpiryWise notifications are replaced to avoid duplicates. Permission is requested only after the user enables reminders.

## Date-only values

Purchase and expiration dates are stored as PostgreSQL `date` strings (`YYYY-MM-DD`) and parsed as local calendar dates in the app. This avoids shifting an expiration day through UTC timezone conversion.

## Performance

Food cards use `React.memo`; pantry uses `FlatList` with bounded rendering; TanStack Query applies a short stale window and shares cached results across dashboard, pantry, reports, and reminders.

## Report interpretation

Monthly activity is derived from `created_at`. The expired count is shown as potential waste, not actual measured waste, because the current schema does not record discarded-food events.
