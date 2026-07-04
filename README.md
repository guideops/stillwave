# Stillwave

A calm, pastel breathing-practice app. Nine breathing methods — from Buddhist
mindful breathing to Wim Hof-style power rounds — each with its own living
animation, rhythm, teaching card and safety guidance. Built with Expo /
React Native so the same codebase ships to iOS, Android and the web (PWA).

<p>
  <em>Lavender nights for 4·7·8, seafoam waves for coherent breathing, a sage
  lotus for alternate nostril, embers for power breath — every method breathes
  differently.</em>
</p>

## The methods

| Category    | Method                | Pattern                    | Visual              |
| ----------- | --------------------- | -------------------------- | ------------------- |
| Foundations | Mindful Breath        | 4 in · 6 out               | Blooming flower     |
| Foundations | Box Breathing         | 4 · 4 · 4 · 4              | Dot tracing a square|
| Foundations | Soft Landing          | 4 in · 8 out               | Drifting leaves     |
| Balance     | 4·7·8 Breath          | 4 · 7 · 8                  | Moonlit night sky   |
| Balance     | Coherent Breathing    | 5.5 in · 5.5 out           | Orb riding a wave   |
| Balance     | Alternate Nostril     | 4 · 4 · 6 each side        | Twin lotus petals   |
| Balance     | Ocean Breath (Ujjayi) | 5 in · 5 out               | Rising tide pool    |
| Advanced    | Power Breath          | 30 breaths + retention ×3  | Flaring ember       |
| Journeys    | Deep Rest Journey     | 4 guided chapters          | Aurora night        |

Advanced breathwork shows a safety acknowledgement before starting and never
presents itself as risk-free. All content is offline — no login, no network.

## Run it on your phone (fastest demo)

```bash
cd stillwave
npm install
npx expo start
```

Install **Expo Go** from the App Store / Play Store, make sure the phone is on
the same Wi-Fi as this machine, then scan the QR code the command prints.
The app runs natively with haptics, keep-awake and 60 fps animations.

## Run as a PWA

```bash
npx expo export --platform web   # outputs dist/
npx serve dist -s                # or deploy dist/ to Netlify/Vercel/Cloudflare
```

Open the URL on your phone and use **Add to Home Screen** — the manifest,
icons and theme colour are already wired up, so it installs with the
Stillwave icon and runs full-screen.

## Ship to the stores

The project is EAS-ready (`ios.bundleIdentifier` / `android.package` are set
to `com.stillwave.app`):

```bash
npm i -g eas-cli
eas login
eas build --platform ios      # App Store build (needs an Apple developer account)
eas build --platform android  # .aab / .apk
```

## Architecture

```
src/
  app/                 expo-router screens
    index.tsx          home — greeting, suggestion, rituals, categories
    method/[id].tsx    teaching card, pattern diagram, safety, duration
    practice/[id].tsx  live session — cues, countdowns, retention, stats
    +html.tsx          web shell (PWA manifest + iOS meta)
  data/methods.ts      all method content, patterns, palettes, copy
  engine/
    useBreathSession.ts  phase state machine (loops, cycles, retention, pause)
    haptics.ts           gentle haptic grammar (phase/segment/complete)
  components/
    visuals/           9 distinct Reanimated breathing animations
    MethodCard, PatternBar, PressableScale, Icon, MethodGlyph
  constants/theme.ts   pastel design tokens (ink, canvas, radii, type, shadows)
  hooks/useStorage.ts  favorites + practice stats (AsyncStorage)
scripts/make-icons.mjs generates all app icons + PWA icons from inline SVG
```

Stack: Expo SDK 57 · React Native 0.86 · expo-router · Reanimated 4 ·
react-native-svg · expo-haptics · AsyncStorage · TypeScript strict.

## Care notes

Breathing practice supports wellbeing; it isn’t medical care. The app repeats
this in-product, gates intense practices behind a safety sheet, and avoids
medical claims by design. Keep it that way when adding content.
