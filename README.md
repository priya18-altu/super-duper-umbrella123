# PLANIVA

A simple, student-friendly festival planner mobile app built with **React Native**, **Expo**, and **TypeScript** (no Flutter).

## Features

- **Explore Lineup** — Live festival countdown banner, quick status stats (Going, Budget left, Checklist readiness), search bar, category filter chips (`Music`, `Tech`, `Cultural`, `Food`, `Workshop`, `Social`), quick Save / Going toggle, and add-event flow.
- **My Schedule** — Day-grouped timeline sorted by start time, `All Saved / Going / Interested` filter, and automatic **time clash detection** when two saved events overlap on the same day.
- **Fest Budget** — Remaining balance with progress bar (warns near/over limit), category spending breakdown, full expense add/edit/delete, and one-tap **Log ticket in Budget** from any paid event.
- **Fest Checklist** — Packing & prep readiness meter grouped into `Essentials`, `Outfit & Comfort`, `Group Prep`, and `Custom`, with quick inline adding, filtering, and reset checks.
- **Offline Persistence** — All events, expenses, checklist items, and student preferences are saved locally via `AsyncStorage`.
- **Customizable Preferences** — Update your name, campus, main festival countdown date, budget limit, and currency symbol (`$`, `₹`, `€`, `£`), or restore sample data anytime.

## Tech Stack

- **React Native** 0.88
- **Expo** SDK 58
- **TypeScript**
- **@expo/vector-icons** (Ionicons)
- **@react-native-async-storage/async-storage**
- **react-native-safe-area-context**

## Getting Started

```powershell
cd PLANIVA
npm install
npm start
```

Then:
- Press `a` for Android Emulator, or scan the QR code in **Expo Go** on your phone.
- Press `w` (or run `npm run web`) to preview in the browser.
- On macOS, press `i` for iOS Simulator.

> Note: On Windows PowerShell with script execution restricted, use `npm.cmd` / `npx.cmd`.

## Project Structure

```text
PLANIVA/
├── App.tsx
├── app.json
├── package.json
└── src/
    ├── theme.ts
    ├── types.ts
    ├── data/seed.ts
    ├── utils/
    │   ├── date.ts
    │   └── storage.ts
    ├── context/PlanivaContext.tsx
    ├── components/
    │   ├── BottomTabBar.tsx
    │   ├── ConfirmModal.tsx
    │   ├── EventCard.tsx
    │   ├── EventDetailModal.tsx
    │   ├── EventFormModal.tsx
    │   ├── ExpenseFormModal.tsx
    │   └── SettingsModal.tsx
    └── screens/
        ├── HomeScreen.tsx
        ├── ScheduleScreen.tsx
        ├── BudgetScreen.tsx
        └── ChecklistScreen.tsx
```
