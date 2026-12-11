/**
 * Wires the NERV theme (see useNervTheme) to the page.
 *
 * Two ways in. On a keyboard, the passphrase toggles it. Keystrokes are
 * ignored while the reader is typing into a field — writing "nerv" in the
 * contact form must not repaint the page — and whenever a modifier is held,
 * so shortcuts never feed the buffer.
 *
 * On a touch device, which has no keyboard to type it on, `?theme=nerv` turns
 * it on. Touch only, so the passphrase stays the one way in on a desktop. The
 * parameter is then dropped from the address, so a shared link does not carry
 * it along. Canonical URLs are built from the path alone, so it never reaches
 * SEO either.
 *
 * Once on, it lasts for the tab: kept in sessionStorage and restored before
 * the first paint by the script in shared/nerv-theme.ts.
 */
import { NERV_STORAGE_KEY } from '~~/shared/nerv-theme'

const PASSPHRASE = 'nerv'
const URL_PARAM = { key: 'theme', value: 'nerv' } as const

// A primary input that cannot hover and is imprecise: a finger. A tablet with
// a keyboard attached still matches, and still gets the parameter; a laptop
// with a touchscreen does not, because its primary input is the trackpad.
const TOUCH_ONLY = '(hover: none) and (pointer: coarse)'

const isEditable = (target: EventTarget | null) =>
  target instanceof HTMLElement
  && (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))

// sessionStorage throws when storage is disabled; the theme then simply lasts
// until the next reload.
const remember = (on: boolean) => {
  try {
    if (on) sessionStorage.setItem(NERV_STORAGE_KEY, '1')
    else sessionStorage.removeItem(NERV_STORAGE_KEY)
  }
  catch { /* storage unavailable */ }
}

export default defineNuxtPlugin(() => {
  const { isNerv, toggle } = useNervTheme()

  // The attribute every rule in nerv-theme.css hangs from, on <html> so the
  // scrollbar, the selection and the body background follow it too. Set by
  // hand rather than through useHead: the restore script sets it before the
  // app exists, and useHead would strip it again on its first render.
  watch(isNerv, (on) => {
    if (on) document.documentElement.dataset.theme = 'nerv'
    else delete document.documentElement.dataset.theme
    remember(on)
  })

  // Once hydration has finished, not on `app:mounted`: the page under
  // <Suspense> is still hydrating then, and switching the theme would change
  // the decoration it is comparing against the server's HTML — a mismatch.
  onNuxtReady(() => {
    // Restored silently: the alert confirms a toggle, not every page load.
    if (document.documentElement.dataset.theme === 'nerv') isNerv.value = true

    const router = useRouter()
    const { query, hash } = router.currentRoute.value

    if (query[URL_PARAM.key] === URL_PARAM.value) {
      if (window.matchMedia(TOUCH_ONLY).matches && !isNerv.value) toggle('url')

      const { [URL_PARAM.key]: _, ...rest } = query
      router.replace({ query: rest, hash })
    }

    let buffer = ''

    window.addEventListener('keydown', (event) => {
      if (event.ctrlKey || event.metaKey || event.altKey || isEditable(event.target)) return
      if (event.key.length !== 1) return

      buffer = (buffer + event.key.toLowerCase()).slice(-PASSPHRASE.length)
      if (buffer !== PASSPHRASE) return

      buffer = ''
      toggle()
    })
  })
})
