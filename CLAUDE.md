# BeReady — Emergency Evacuation Survival PWA

> Offline-first PWA that helps people prepare for, navigate, and survive natural disasters. The core promise: **the app works when the network doesn't.** Solo one-week build for a "Solve a World Problem" project, demoed live on real phones via a hosted URL + QR code.

---

## Tech Stack

- **Framework:** Next.js 14 (App Router), TypeScript strict
- **Styling:** Tailwind CSS + shadcn/ui
- **State:** Zustand
- **Storage:** Dexie.js (IndexedDB) + Web Crypto API for the vault
- **Maps:** Leaflet + react-leaflet with OpenStreetMap tiles (free, no API key)
- **Geocoding:** Nominatim (OpenStreetMap, free, no API key)
- **PWA / offline:** Serwist (service worker)
- **Icons:** Lucide React
- **Animation:** Framer Motion
- **Confetti / celebration:** canvas-confetti (web-native, ~14kb)
- **Auth (vault unlock only):** WebAuthn passkey (presence check) + PBKDF2 passphrase (actual key wrapping)
- **Deployment:** Vercel (free tier)
- **Package manager:** pnpm

**DO NOT add:** a backend, account system, analytics, or any external API requiring keys. The entire app runs on keyless free services.

---

## Folder Structure

```
/app
  /(home)/page.tsx              # home dashboard
  /checklist/page.tsx           # category list
  /checklist/[slug]/page.tsx    # category detail
  /vault/page.tsx               # vault (biometric-gated)
  /library/page.tsx             # first aid + survival index
  /library/[slug]/page.tsx      # library entry detail
  /map/page.tsx                 # offline map (dynamic import, ssr:false)
  /alerts/page.tsx              # alerts feed
  /sos/page.tsx                 # full-screen SOS
  /settings/contacts/page.tsx   # emergency contacts
  /settings/location/page.tsx   # auto/manual location override
  /layout.tsx                   # root layout with persistent SOS FAB + bottom nav

/components
  /ui/         # shadcn primitives (button, card, sheet, dialog, drawer, etc.)
  /features/   # app composites (ScoreRing, AlertCard, FeatureTile, SOSButton,
               #   MapView — the actual Leaflet component, imported with ssr:false)

/lib
  db.ts        # Dexie instance + schema
  crypto.ts    # Web Crypto wrappers (PBKDF2 key derivation, AES-GCM encrypt/decrypt)
  location.ts  # getAutoLocation() + geocodeAddress() helpers
  sms.ts       # sms: link builder
  log.ts       # no-op-in-production logger
  constants.ts

/stores
  preparedness.ts  # checklist progress + readiness score
  alerts.ts        # active + cached alerts
  sos.ts           # SOS state, contacts
  vault.ts         # vault unlock state
  location.ts      # auto/manual mode + manualLocation override

/hooks
  useLocation.ts   # central location source — every feature reads from this

/data
  checklist.json   # static checklist content
  library.json     # bundled first aid + survival content
  places.geojson   # shelter/hospital/gas/water pins for demo region
  routes.geojson   # evacuation routes for demo region

/public
  /assets          # siren.mp3, icons, splash
  /tiles           # (optional) pre-bundled map tiles; otherwise SW caches at runtime

/config
  theme.ts         # design tokens
  region.ts        # DEMO_REGION bounds + center + DEMO_PRESETS list
```

---

## Design System

### Colors (Tailwind classes)

| Token | Class | Hex |
|---|---|---|
| Background | `bg-zinc-950` | #09090b |
| Surface | `bg-zinc-900` | #18181b |
| Surface elevated | `bg-zinc-800` | #27272a |
| Border | `border-zinc-800` | — |
| Text primary | `text-zinc-50` | #fafafa |
| Text secondary | `text-zinc-400` | #a1a1aa |
| Accent (sparingly) | `text-red-500` / `bg-red-600` | #dc2626 |
| Warning | `bg-amber-500` | #f59e0b |
| Safe | `bg-emerald-500` | #10b981 |
| Info | `bg-blue-500` | #3b82f6 |

**Alert severity scale:**
- Extreme: `bg-red-900 text-red-100`
- Severe: `bg-red-700 text-red-50`
- Moderate: `bg-amber-600 text-amber-50`
- Minor: `bg-yellow-500 text-yellow-950`

### Typography

- Font: **Inter** via `next/font/google`
- Mono (GPS coordinates only): **JetBrains Mono**
- Scale: `text-xs` → `text-7xl`
- Body minimum: `text-base` (16pt)
- Buttons: `text-lg` (18pt)
- SOS GPS display: `text-5xl` to `text-7xl`
- High weight contrast — use 600/700 for hierarchy

### Spacing, sizing, corners

- 4pt base grid (Tailwind default)
- Touch targets minimum `h-11 w-11` (44pt); SOS controls `h-16` or larger
- Cards: `rounded-xl`
- Sheets / drawers: `rounded-2xl`
- Buttons / pills: `rounded-full`

### Motion

- Framer Motion springs (stiffness 300, damping 30 defaults)
- SOS button: slow pulse when idle (`animate-pulse` or custom)
- Score ring: animate value changes
- Confetti burst at checklist milestones (25 / 50 / 75 / 100%) via canvas-confetti
- Page transitions: subtle 8px fade-slide

---

## Coding Standards

- **TypeScript strict mode.** No `any` without a comment justifying it.
- **Server components by default.** Add `"use client"` only when state, browser APIs, or event handlers require it.
- Prefer **named exports**.
- File naming: kebab-case for files, PascalCase for components, camelCase for utilities.
- One default export per component file (+ its types).
- **No `useEffect` for data fetching** in server components — fetch in the server component itself.
- Wrap every browser API call (geolocation, crypto, IndexedDB, WebAuthn) in try/catch. These can fail silently in private mode, on iOS, or in older browsers.
- Every screen has loading + error states.
- No raw `console.log` in committed code — use `lib/log.ts` (no-op in production).
- Components stay under ~150 lines; extract sub-components above that.

---

## Critical Rules

### Offline-first is non-negotiable
- Every screen must render meaningfully without network.
- Network calls always have an offline fallback (cached data + "last updated" timestamp).
- The service worker pre-caches: app shell, library content, checklist content, OSM map tiles for the demo region (pre-warmed on first map load), and the most recent alerts.

### No backend, no accounts, no cloud sync
- All data lives in the user's browser via IndexedDB.
- The vault never transmits encrypted blobs anywhere.
- Allowed outbound calls only:
  - `api.weather.gov` — NWS alerts
  - `tile.openstreetmap.org` — map tiles
  - `nominatim.openstreetmap.org` — address geocoding (manual location override)
  - `sms:` / `tel:` / `geo:` / `maps:` — OS handoffs

### Vault encryption rules
- Master key: AES-GCM 256, generated via `crypto.subtle.generateKey`.
- **Key wrapping:** PBKDF2-derived KEK from a user-set passphrase wraps the master key at rest.
- **WebAuthn passkey:** acts as a presence/biometric gate on the vault UI only. It does not derive the cryptographic key — the passphrase does. This keeps the implementation simple and portable across browsers; the user still sees a Face ID / Touch ID prompt.
- If no passkey is enrolled, fall back to passphrase-only unlock. Never dead-end the user.
- Never log decrypted contents. Never persist decrypted blobs.
- Documents encrypted before going into IndexedDB.

### Location handling
- All location reads go through `useLocation()` (in `/hooks/useLocation.ts`). Never call `navigator.geolocation` directly from a feature component.
- `useLocation()` returns `{ lat, lng, label, source: 'auto' | 'manual' | 'fallback' }`.
- The store supports two modes:
  - **auto:** uses `navigator.geolocation` with a 10s timeout, cached for 5 min.
  - **manual:** uses a user-selected location (via address search through Nominatim, or via DEMO_PRESETS).
- Fallback (both null): returns `DEMO_REGION.center` with `source: 'fallback'`.
- When in manual or fallback mode, the home dashboard shows a small pill badge linking to `/settings/location`.
- The Map, Alerts, SOS, and Home features all react to mode changes — verify each on every location-related change.

### Disclaimer requirement
- Library index shows: "Informational only — not a substitute for professional medical or emergency advice."
- "Call 911" callouts must be unmistakable.
- Evacuation routes in `routes.geojson` carry `"demo": true` and are not real evacuation orders.

### Accessibility is a hard requirement
- WCAG AA minimum, AAA where feasible.
- All interactive elements keyboard-accessible with visible focus rings.
- Color is never the only signal — always pair with icon or text.
- Test with VoiceOver / TalkBack before the final demo.

---

## Environment Variables

`.env.local` template:

```bash
NEXT_PUBLIC_NWS_CONTACT_EMAIL=    # required by NWS API + Nominatim User-Agent
NEXT_PUBLIC_DEMO_REGION=Novato, CA
```

| Service | Purpose | Auth | Notes |
|---|---|---|---|
| `api.weather.gov` | Live alerts | None | Requires `User-Agent` with contact email |
| `tile.openstreetmap.org` | Map tiles | None | Attribution required: "© OpenStreetMap contributors" |
| `nominatim.openstreetmap.org` | Address geocoding | None | Polite limit: 1 req/sec. Send `User-Agent` with contact email. |
| Geolocation | User location | User prompt | Always handle denial + timeout |
| Web Crypto | Encryption | None | Built-in |
| WebAuthn | Vault unlock (presence) | None | Requires HTTPS in prod |

**No service in this app requires a signup, account, or paid plan.**

---

## Demo Region

Defined in `/config/region.ts`:

- **Name:** Marin County, CA
- **Center:** Novato (38.1074, -122.5697)
- **Bounds:** SW (37.85, -122.85) → NE (38.35, -122.30) — covers Marin + Petaluma + a bit east
- **Zoom range:** 11–15 (pre-cached for offline)

**DEMO_PRESETS** (for the location override / demo flow):
- Novato, CA — default
- Paradise, CA — Wildfire (2018 Camp Fire)
- New Orleans, LA — Hurricane (Katrina region)
- Houston, TX — Flood (Harvey region)
- Anchorage, AK — Earthquake

---

## Common Commands

```bash
pnpm dev          # next dev
pnpm build        # next build
pnpm start        # next start
pnpm typecheck    # tsc --noEmit
pnpm lint         # next lint
pnpm format       # prettier --write .
```

---

## Gotchas (read before debugging)

- **Leaflet + Next.js SSR:** Leaflet cannot run on the server. The map component must be imported via `dynamic(() => import('./MapView'), { ssr: false })`. Don't put Leaflet code directly in a page file.
- **Leaflet default icon Webpack fix:** Leaflet's default marker icons break in Next.js builds. Apply the standard `L.Icon.Default.mergeOptions` fix using URLs from `leaflet/dist/images/`.
- **Leaflet CSS import:** `leaflet/dist/leaflet.css` must be imported in `/app/layout.tsx` or tiles render misaligned/stretched.
- **iOS PWA limitations:** no background location, unreliable Web Push, no LED access. Strobe is faked with a full-white div flashing at ~4Hz.
- **HTTPS required** for geolocation, WebAuthn, and the service worker. Localhost works in dev; production needs HTTPS (Vercel handles this).
- **Service worker caching is sticky.** In dev, frequently clear Application → Storage to avoid stale-asset confusion. Disable SW in dev if needed.
- **Geolocation can hang forever.** Always pass a `timeout` to `getCurrentPosition`. Fall back to the last cached location in IndexedDB, then to `DEMO_REGION.center`.
- **NWS API has soft rate limits.** Cache responses ≥5 min. Always send a `User-Agent` header with a real contact email or NWS will block you.
- **Nominatim polite limit:** ≤1 request/second. Debounce the search input ≥300ms. Send a `User-Agent` with your contact email — they enforce this.
- **Service worker scope:** must be at root (`/sw.js`). Don't nest it.
- **WebAuthn UX:** if a user has no passkey enrolled, fall back to passphrase only. Don't dead-end them.

---

## Feature Build Order

| # | Feature | Priority | Notes |
|---|---|---|---|
| 1 | Foundation + design system | P0 | Day 1 |
| 2 | Home dashboard | P0 | Day 1 |
| 3 | Preparedness checklist + score + confetti | P0 | Day 2 |
| 4 | Document vault (passkey gate + PBKDF2) | P0 | Day 3 |
| 5 | First aid + survival library | P0 | Day 4 |
| 6 | Offline map + routes + pins + location override | P0 | Day 5 |
| 7 | SOS mode | P0 | Day 6 AM |
| 8 | Alerts feed (NWS, location-aware) | P0 | Day 6 PM |
| 9 | Onboarding + install prompt | P1 | Day 7 |
| 10 | Polish + demo prep + iPad pre-cache | P1 | Day 7 |

---

## Out of Scope (Do Not Build)

- User accounts / login
- Cloud sync of any kind
- Family/group real-time tracking
- Push notifications
- Live traffic data
- Real-time shelter capacity
- Mesh networking
- Multi-language support
- Native iOS/Android app

---

## When in Doubt

- Choose **offline** over online.
- Choose **static content** over fetched.
- Choose **accessibility** over cleverness.
- Choose **a working demo** over perfect architecture.
- This must be demoable in 90 seconds on stage, including airplane-mode test. Keep that filter on every decision.