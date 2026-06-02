export const APP_NAME = "BeReady";
export const APP_VERSION = "0.1.0";

// NWS Alerts API
export const NWS_BASE = "https://api.weather.gov";
export const NWS_ALERTS_TTL_MS = 5 * 60 * 1000; // 5-minute cache per NWS rate limit guidance
export const NWS_USER_AGENT = `(${APP_NAME} v${APP_VERSION}, ${process.env.NEXT_PUBLIC_NWS_CONTACT_EMAIL ?? "contact@example.com"})`;

// Vault
export const VAULT_KEY_ALGO = "AES-GCM" as const;
export const VAULT_KEY_LENGTH = 256;
export const VAULT_IV_LENGTH = 12; // bytes
export const VAULT_SALT_LENGTH = 16; // bytes, for the passphrase KDF
export const VAULT_PBKDF2_ITERATIONS = 310_000; // OWASP-recommended floor for PBKDF2-SHA256

// SOS
export const SOS_COUNTDOWN_SECONDS = 5;
export const SOS_MAX_CONTACTS = 5;
export const SOS_STROBE_INTERVAL_MS = 125; // ~4Hz on/off cycle (faked strobe — iOS PWAs cannot access the torch)
export const SOS_HAPTIC_INTERVAL_MS = 1000; // continuous buzz while SOS is active
export const SOS_ALARM_SRC = "/assets/sos-alarm.mp3";

// Geolocation
export const GEO_TIMEOUT_MS = 10_000;
export const GEO_MAX_AGE_MS = 60_000;

// Offline
export const LAST_FETCH_KEY = "beready:last_fetch";
