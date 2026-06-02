# BeReady — Agent Notes

**BeReady is a Next.js 14 PWA. It is NOT an Expo / React Native app.**

This file previously pointed at the Expo docs from an early, abandoned assumption.
That was stale and caused repeated confusion. The project was deliberately
reconsidered and re-confirmed as a Next.js 14 App Router PWA. See `CLAUDE.md` for the
full, authoritative spec.

Do **not** use Expo / React Native APIs (`expo-*`, `FileSystem`, `react-native-*`,
SQLite, native `Image`, etc.). The web-native equivalents are:

| If tempted to reach for… | Use instead |
|---|---|
| `expo-local-authentication` (Face ID) | WebAuthn / passkey assertion (passphrase fallback) |
| `expo-crypto` / `expo-secure-store` | Web Crypto `AES-GCM 256`, key wrapped at rest |
| `FileSystem.documentDirectory` | IndexedDB blobs via Dexie |
| `expo-document-picker` | `<input type="file">` |
| `react-native-pdf` | PDF.js / `<iframe>` |
| SQLite | Dexie tables |

When in doubt, `CLAUDE.md` wins.
