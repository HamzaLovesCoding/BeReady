const isDev = process.env.NODE_ENV === "development";

export const log = {
  info:  (...args: unknown[]) => isDev && console.info("[beready]", ...args),
  warn:  (...args: unknown[]) => isDev && console.warn("[beready]", ...args),
  error: (...args: unknown[]) => isDev && console.error("[beready]", ...args),
};
