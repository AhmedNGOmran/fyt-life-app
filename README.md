# FYT Life — FYT Strength Phase 1 (mobile app)

A React Native (Expo, TypeScript) replica of Ahmed's **FYT Strength Phase 1**
web space, as a phone app. Same 43 exercises, same dark gym theme
(`#101214` background, volt-green `#c6f135` accent), same calorie maths.

## What it does

- Three tabs at the top: **Upper** (Day 1), **Lower** (Day 2), **Home** (Day 3)
- Every exercise as a card: demo photo, name, sets × reps, tempo, rest time,
  MuscleWiki demo link (opens in the phone browser), and calories for that
  exercise
- Tap to tick off each set; log the weight used per exercise (updates its
  calorie estimate)
- Session calorie total at the top, updating as sets are ticked. Body weight
  defaults to 84 kg and is editable — calories use the same MET formula as
  the web page: `kcal = MET × 3.5 × kg ÷ 200 × active minutes`, scaled by
  `(body kg + load kg) ÷ body kg` when a weight is logged
- Rest timer: starts automatically after you tick a set (countdown with Skip),
  plus a start-timer button on the timed warm-up / cardio exercises
- Ticks, weights and body weight are saved on the device with AsyncStorage,
  so a session survives closing the app (the shareable web page could not save)
- "Workout complete" banner when every exercise in the day is ticked, plus a
  per-section session summary and a reset for the day

## Exercise counts

| Day | Exercises |
| --- | --- |
| Upper Body (Day 1) | 14 |
| Lower Body (Day 2) | 14 |
| Home Circuit (Day 3) | 15 |
| **Total** | **43** |

Exercise data lives in `src/data/exercises.ts`, extracted verbatim from the
shareable space (`~/workspace/ts-spaces/fyt-strength-phase-1-shareable/index.html`).
Photos are the plan's own demo images, embedded as base64 data URIs in
`src/data/images.ts` (which merges `images-1.ts` to `images-4.ts`;
max 640 px wide, quality 60) — the GitHub connection
can only push text files, not binary photos, so the photos live in the code
as text and the app works exactly the same. Originals are kept in
`assets/images/` (not pushed). To change a photo, replace the file there and
re-run `python3 scripts/embed_images.py`.

## Run it on an iPhone (Expo Go)

No build needed — it runs in Expo Go with only the project's bundled modules
(AsyncStorage, expo-font), so no custom dev build is required.

1. On the iPhone, install **Expo Go** from the App Store and sign in (or not —
   scanning the QR code works without an account for local projects).
2. On this machine, from the project folder:
   ```sh
   cd ~/workspace/fyt-life-app
   npm install        # only needed the first time
   npx expo start
   ```
3. Make sure the iPhone and this machine are on the same Wi-Fi network.
4. In Expo Go, tap **Scan QR code** and point the camera at the QR code in
   the terminal (or press `s` in the terminal to switch to a manual URL).
5. The app opens on the phone. Ticks and weights persist on the device.

If the phone cannot reach the dev server, check the Wi-Fi network and the
machine's firewall; `npx expo start --tunnel` is a fallback (slower).

## Run it in a browser instead (no Expo Go, no sign-in)

The project also has web support (`react-dom` + `react-native-web`):

```sh
npx expo start --web --tunnel
```

Open the tunnel URL it prints in any browser (Safari on the iPhone works).
Same app, same saved sessions (stored in the browser), no Expo account
needed. Add it to the Home Screen from Safari to make it feel like an app.

## Develop

```sh
npx tsc --noEmit   # typecheck
npx expo export    # production bundles (iOS + Android + web) into dist/
```

## Notes / differences from the web space

- The web space shows one "current exercise" at a time with Previous/Next
  buttons; the app shows all of the day's exercises as a scrollable list of
  cards instead (better for a phone at the gym).
- The web page used `object-position` to crop some photos; React Native has
  no equivalent, so photos are centre-cropped with `cover` (the two white
  line-art images — Overhead Press, Hyperextension — use `contain` on white,
  as on the web page).
- The web space had no videos — only still demo photos, linked out to
  MuscleWiki. Same here: photos in the app, demo videos via the MuscleWiki
  link on each card.
- The app does not use Expo Router (single screen, day switcher only) and is
  not published to Expo. The app icon/splash images were removed from
  `app.json` because the GitHub connection cannot push binary files; Expo Go
  uses its default icon.
