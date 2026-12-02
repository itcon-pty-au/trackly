// Site-wide settings. Update these in one place.

// Google Play listing for the app. While this is empty, "Download" buttons
// scroll to the download section instead of opening the store.
export const PLAY_STORE_URL = '';

export const APP_VERSION = '1.0.0';
export const MIN_ANDROID = '8.0';

// Base path without a trailing slash ('' when the site is served from the root).
export const base = import.meta.env.BASE_URL.replace(/\/$/, '');

// Absolute URL for a path on this site, e.g. absoluteUrl('/templates/weight.json').
export const absoluteUrl = (path: string, site: URL | undefined) =>
  site ? new URL(`${base}${path}`, site).href : `${base}${path}`;
