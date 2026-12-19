// The public address of the site (www: breakbook.co redirects there), used for canonical URLs, the sitemap and
// share previews. Set NEXT_PUBLIC_SITE_URL to override it (for a staging domain).
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://www.breakbook.co").replace(/\/+$/, "");
export const SITE_NAME = "BreakBook";

/** For app screens that are personal or empty without the visitor's own data. */
export const NOINDEX = { index: false, follow: true } as const;
