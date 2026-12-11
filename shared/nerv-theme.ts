/**
 * The NERV theme survives reloads for as long as the tab stays open: it is
 * kept in sessionStorage under this key (see app/plugins/nerv-theme.client.ts).
 *
 * Shared with nuxt.config.ts, which inlines the script below into <head>.
 */
export const NERV_STORAGE_KEY = 'nerv-theme'

/**
 * Restores the theme before the first paint. The server always renders the
 * default theme, so without this a reload would flash the default palette
 * until the app hydrates.
 *
 * Only the attribute is set here, which is all the CSS needs. The app's own
 * state catches up once hydration has finished: switching it any earlier
 * would change server-rendered text mid-hydration.
 *
 * Wrapped in try: sessionStorage throws when storage is disabled.
 */
export const NERV_RESTORE_SCRIPT = `try{if(sessionStorage.getItem(${JSON.stringify(NERV_STORAGE_KEY)})==='1')document.documentElement.setAttribute('data-theme','nerv')}catch(e){}`
