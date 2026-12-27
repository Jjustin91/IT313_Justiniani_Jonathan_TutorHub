# TutorHub — Campus Peer Tutoring App

A mobile peer tutoring app built with Expo, React Native, TypeScript, and Supabase that lets students sign in, browse and search campus tutoring sessions, book a spot with schedule conflict checks, check in within 200 meters of the room, set local reminders, and manage their profile photo.

## Screenshots

| Login | Sessions | Session Details (Booked) | Schedule Conflict Warning |
| :---: | :---: | :---: | :---: |
| ![Login](docs/screenshots/login.png) | ![Sessions](docs/screenshots/sessions.jpg) | ![Session Details](docs/screenshots/details.jpg) | ![Schedule Conflict](docs/screenshots/conflict.png) |

| My Bookings (Grouped by Day) | Profile & Dark Mode |
| :---: | :---: |
| ![My Bookings](docs/screenshots/bookings.png) | ![Profile](docs/screenshots/profile.png) |

## Features (User Point of View)

- **Account Sign-In & Registration**: Sign up and log in with email and password, see clear validation and friendly error messages, stay signed in across app restarts, and log out safely.
- **Browse, Search & Filter Sessions**: View all weekly tutoring sessions with subject initial badges, schedules, descriptions, and pull-to-refresh. Search by subject or tutor name and combine with category chips (`All`, `Programming`, `Math`, `Science`, `Languages`, `Business`) plus a one-tap **Clear** button.
- **Book & Cancel Sessions**: Open a session to inspect tutor, room, seats, and schedule, then book it in a modal form validated for a 10-digit Student ID and a topic of at least 5 characters. Cancel any booking with a confirmation prompt.
- **Schedule Conflict Check (F21)**: Warns students before double-booking overlapping sessions on the same day, marks conflicting sessions on the Sessions list with a **Conflict** badge, and changes the booking button to **Book anyway**.
- **200 m Room Check-In**: Verifies the student's current GPS position against the tutoring room coordinates using the Haversine distance formula (`distanceM`) and marks the booking as **Checked in** only when within 200 meters.
- **Local Session Reminders**: Schedules a local notification naming the subject and room (using a 5-second delay for easy testing); tapping again cancels the reminder.
- **Profile Photo Management**: Choose a square-cropped profile photo from the photo library or take one with the camera, with clear handling for granted, denied, and blocked permissions (including an **Open Settings** action).
- **Private Bookings via Row Level Security**: Every student only sees and modifies their own bookings, enforced directly by PostgreSQL RLS policies in Supabase.

## Tools & Architecture

- **Expo & React Native (TypeScript strict mode)**: Cross-platform mobile runtime and native module ecosystem styled exclusively with `StyleSheet.create` and Flexbox.
- **React Navigation 7** (`@react-navigation/native`, `@react-navigation/native-stack`, `@react-navigation/bottom-tabs`): Handles the declarative root navigator, auth stack, bottom tabs, and modal booking screen. *(Chosen navigation library: **React Navigation 7**.)*
- **Zustand + AsyncStorage** (`@react-native-async-storage/async-storage`): Manages persisted client UI state (search query, selected category, profile photo URI, scheduled reminder IDs, and dark mode preference).
- **TanStack Query** (`@tanstack/react-query`): Loads, caches, refetches, and invalidates server data (`sessions` and `bookings`) with loading, error/retry, and mutation states.
- **Supabase** (`@supabase/supabase-js`): Provides PostgreSQL database tables, Row Level Security (RLS), and email/password authentication.
- **Expo Device Packages**:
  - `expo-image-picker` for square-cropped library and camera profile photos.
  - `expo-location` for foreground GPS check-in within 200 meters.
  - `expo-notifications` for cancellable local session reminders.
- **@expo/vector-icons**: Tab bar and status icons (`Ionicons`).
- **Jest + `jest-expo` + React Native Testing Library**: Unit, component, and mocked-service screen testing.
- **EAS Build**: Builds the installable Android preview APK (`eas.json`).

## Navigation Structure & Route Params

TutorHub uses **React Navigation 7** (`src/navigation/`):

```text
RootNavigator (follows AuthContext session & Zustand hydration)
├── SplashScreen              (while auth session or persisted stores are loading)
├── AuthStack                 (when signed out)
│   ├── Login
│   └── Register
└── RootStack                 (when signed in)
    ├── Tabs (AppTabs)
    │   ├── Sessions          (FlatList with search & category chips)
    │   ├── MyBookings        (SectionList grouped by day; red tab badge hidden at 0)
    │   └── Profile           (photo picker/camera, dark mode toggle, log out)
    ├── SessionDetails        params: { sessionId: number }  (header title = session subject)
    └── BookSession (modal)   params: { sessionId: number }
```

Route params pass only `{ sessionId: number }`—never a whole session object—and the app never manually navigates between `AuthStack` and `RootStack`.

## Where State Lives and Why

| State | Location | Why |
| :--- | :--- | :--- |
| Auth session & loading | `AuthContext` (`src/context/AuthContext.tsx`) | Global, read-only session state restored from Supabase Auth; controls which navigator renders via guarded `useAuth()`. |
| Search query & category filter | `useFilterStore` (`src/store/useFilterStore.ts`, key `tutorhub:filter:v1`) | Client UI filter state read through atomic Zustand selectors and persisted in AsyncStorage across restarts. |
| Profile photo, reminder IDs, theme mode | `useProfileStore` (`src/store/useProfileStore.ts`, key `tutorhub:profile:v2`) | Device-local user preferences persisted in AsyncStorage with a versioned key prefix; profile photos and reminders are scoped per `userId` so accounts never share them. |
| Active theme palette | `ThemeContext` (`src/context/ThemeContext.tsx`) | Derived light/dark color tokens shared cleanly across screens and navigators via guarded `useTheme()`. |
| Tutoring sessions & bookings | TanStack Query (`useSessions`, `useBookings`, `useBookSession`, `useCancelBooking`, `useCheckIn`) | Server state owned by Supabase; provides caching (`staleTime`), pull-to-refresh, error/retry states, and automatic cache invalidation on mutations. |
| Form inputs & field errors | Local component state (`useState`) | Short-lived form state inside `LoginScreen`, `RegisterScreen`, and `BookSessionScreen`. |

## Innovation (F21 & F22)

### F21 — Schedule Conflict Check
`hasConflict(candidate, bookedSessions)` in `src/utils/hasConflict.ts` converts 24-hour `'HH:MM'` times into minutes and checks whether any already-booked session occurs on the same day with strictly overlapping intervals (`candidateStart < bookedEnd && candidateEnd > bookedStart`). Sessions that only touch (such as `13:00–14:30` and `14:30–16:00`) do **not** conflict.
- On **Sessions**, unbooked sessions that overlap an existing booking show a red **Conflict** badge.
- On **Book Session**, a warning banner names the conflicting session and its time window, and the submit button changes to **Book anyway**.
- Tested in `src/__tests__/hasConflict.test.ts` (overlap, touching boundaries, different days, empty list, self-exclusion).

### F22 — Custom Enhancements
1. **Weekday-Grouped `SectionList` on My Bookings**: `groupBookingsByDay()` (`src/utils/formatSchedule.ts`, unit-tested in `src/__tests__/groupBookingsByDay.test.ts`) organizes a student's bookings into weekday sections (`Monday` through `Saturday`), sorted chronologically within each day, with a session count pill per day.
2. **Persisted Dark Mode (`ThemeContext`)**: A guarded `useTheme()` hook and **Dark mode** switch on the **Profile** tab seamlessly theme screens, cards, inputs, headers, and bottom tabs while persisting the user's choice in AsyncStorage.
3. **GitHub Actions CI (`.github/workflows/ci.yml`)**: Automatically runs `npx tsc --noEmit` and `npm test` on every push and pull request.

## How to Run the App

### 1. Set up Supabase
1. Create a free project at [supabase.com](https://supabase.com).
2. Open the **SQL Editor** and run the full contents of [`supabase/schema.sql`](supabase/schema.sql). This creates the `sessions` and `bookings` tables, enables RLS, adds all four `bookings` policies (`select`, `insert`, `update`, `delete` where `user_id = auth.uid()`), and seeds the 8 starter sessions.
3. Optional for testing check-in (F14): update the `lat` and `lng` of one session in Supabase to your current campus/home location.

### 2. Configure environment variables
```bash
npm install
cp .env.example .env
```
Edit `.env` and fill in your Supabase Project URL and public anon key:
```env
EXPO_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-public-anon-key
```
*(Never commit `.env` or your Supabase `service_role` key.)*

### 3. Start Expo
```bash
npx expo start
```
Open the app in Expo Go or an Android emulator.

### Demo Account
- Register a new student account directly on the **Register** screen (or create two accounts such as `student1@ustp.edu.ph` and `student2@ustp.edu.ph` in Supabase Auth to verify Row Level Security isolation).

## How to Run Typecheck & Tests

```bash
npx tsc --noEmit
npm test
```

## Building the Android Preview APK (EAS Build)

1. Update `android.package` in `app.json` to your unique reverse-domain package ID (`com.<yourlastname>.tutorhub`) if needed.
2. Set `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY` in your EAS environment variables (or in `eas.json` under `build.preview.env` for local preview builds without committing private secrets).
3. Run:
   ```bash
   npx eas-cli@latest login
   npx eas-cli@latest build:configure
   npx eas-cli@latest build --platform android --profile preview
   ```
4. **Preview Build Link**: https://expo.dev/accounts/jjustin91/projects/tutorhub/builds/a3164ce3-1d73-44df-a500-a97f0d4a65e3

## Debugging Story (F19)

- **Reproduce**: After creating the Supabase database tables and logging in on Expo Go, the **Sessions** screen consistently failed with `"Could not load tutoring sessions. Check your internet connection and try again."` even though internet access, `.env` keys, and Row Level Security policies were configured.
- **Locate**: Inspecting `src/services/sessionsApi.ts` showed that any Supabase query error is mapped to that friendly error banner. Querying the Supabase REST endpoint `/rest/v1/sessions` directly returned HTTP `401` with PostgreSQL error code **`42501`**: `permission denied for table sessions`.
- **Explain**: Even when Row Level Security (RLS) is enabled and a `SELECT` policy exists for `anon` and `authenticated`, PostgreSQL evaluates **table-level `GRANT` privileges** before RLS policies run. Without explicit role grants on `sessions`, `bookings`, and the identity sequences in the `public` schema, PostgreSQL rejected queries before checking RLS.
- **Fix**: Ran `GRANT USAGE ON SCHEMA public`, `GRANT SELECT` on `public.sessions`, `GRANT SELECT, INSERT, UPDATE, DELETE` on `public.bookings`, and `GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public` in the Supabase SQL Editor, and added those four grant statements to `supabase/schema.sql`. Tapping **Retry** immediately loaded all 8 sessions and allowed bookings and check-ins to succeed.

*(Additional fix caught during two-account testing: `useProfileStore` initially stored a single global `photoUri` and `remindersBySessionId`, which caused Account 1 and Account 2 to share a profile photo on the same device. Fixed by scoping both per `userId` under AsyncStorage key `tutorhub:profile:v2`.)*
