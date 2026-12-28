# ExpiryWise Demo Video Script

**Target length:** 5–7 minutes  
**Recording setup:** Use the latest app in Expo Go or the installed preview APK. Use a demo account and pantry entries only. Do not show `.env`, keys, passwords, personal notification content, or the Supabase dashboard with private user data.

## 0:00–0:25 — Introduction

**On screen:** App icon, then open ExpiryWise.

**Say:**  
“Hi, this is ExpiryWise, a smart pantry and food expiration tracker built for my IT 313 mobile programming project. It helps a household keep an inventory, see what is expiring, and reduce avoidable food waste.”

## 0:25–1:05 — Sign in and dashboard

**On screen:** Sign in with the demo account, then show Dashboard summary cards and category row.

**Say:**  
“ExpiryWise has one user role. Each account sees only its own pantry. The dashboard totals come from Supabase records rather than hardcoded sample numbers. The summary distinguishes total items, fresh items, expiring-soon items, and expired items.”

**Show:** Pull down to refresh if the network is available. Point out the recent additions and Add Food action.

## 1:05–2:10 — Pantry and food entry

**On screen:** Open Pantry; demonstrate search, one category filter, and expiration sorting. Tap Add Food.

**Say:**  
“The pantry is backed by Supabase. Search, category selection, and sorting are UI state in Zustand; the food records themselves are cached and synchronized with TanStack Query.”

**Show:** Submit an invalid form once and show the validation message. Select a category, quantity/unit, purchase date, expiration date, and storage location.

**Say:**  
“The form uses React Hook Form and Zod. Dates use the device date picker, and the date-only logic avoids accidental timezone shifts.”

## 2:10–2:55 — Camera/gallery and saved item

**On screen:** Tap Take Photo and grant camera access, or choose a photo from the gallery. Preview, save, then open the item.

**Say:**  
“Camera access is requested only when I choose to take a photo. Gallery selection is a separate option. Images are uploaded to a private Supabase Storage bucket under the signed-in user’s folder, and the app uses short-lived signed URLs to display them.”

**Show:** The image preview and the item details with quantity, location, expiration status, and remaining time.

## 2:55–3:35 — Edit and delete safety

**On screen:** Edit one field and save; return to Pantry. If using a disposable demo item, demonstrate Delete and its confirmation, then cancel or confirm.

**Say:**  
“Edits refresh the shared pantry data so Dashboard and Reports stay in sync. Deleting asks for confirmation first.”

## 3:35–4:15 — Expiration reminders

**On screen:** Open Reminders, enable notifications, grant permission, and show the lead-time choices.

**Say:**  
“Reminders are local notifications scheduled on this device. The user chooses a lead time of one, three, or seven days. The app cancels and rebuilds its own scheduled reminders when items or settings change, avoiding duplicates.”

**Optional:** Show a denied-permission state only if it can be demonstrated safely without disrupting the demo account.

## 4:15–4:45 — Reports and settings

**On screen:** Show category totals, monthly additions chart, potential-waste count, then Settings.

**Say:**  
“Reports use current database records. The expired count is labeled potential waste because this version does not record actual disposal events. Settings shows the signed-in account and provides sign out.”

## 4:45–5:35 — Architecture, tests, and build evidence

**On screen:** Briefly show the project folders and run these commands from the project directory:

```powershell
npm run typecheck
npm test
```

**Say:**  
“Expo Router organizes the routes. Supabase provides authentication, PostgreSQL, row-level security, and private Storage. TanStack Query manages server state; Zustand holds pantry filters. The food cards are memoized, and the Pantry uses FlatList with bounded rendering.”

“The automated tests cover authentication and food validation, expiration calculations, the summary component, the dashboard empty state, and a render-count assertion for the memoized food card.”

**APK segment — include only after completing the build:**  
Show the EAS build result, install the resulting APK on Android, and briefly launch it. Say the actual build profile and date. Do not imply this step is complete until a real APK has been generated and installed.

## 5:35–5:50 — Closing

**On screen:** Dashboard.

**Say:**  
“That concludes the ExpiryWise demonstration. The project combines real backend persistence, secure per-user data access, device features, validation, testing, and an Android build workflow.”

## Recording notes

- Replace all example/demo data with data from the account you will actually show.
- Keep any email address, passwords, project keys, and service-role credentials off camera.
- Record the APK portion only after the APK has been installed and launched.
- If an internet or permission prompt appears unexpectedly, pause the recording and restart from the last clean step rather than claiming success.
