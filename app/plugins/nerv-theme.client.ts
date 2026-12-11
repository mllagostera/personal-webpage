/**
 * The two ways into the NERV theme (see useNervTheme).
 *
 * On a keyboard, the passphrase toggles it. Keystrokes are ignored while the
 * reader is typing into a field — writing "nerv" in the contact form must not
 * repaint the page — and whenever a modifier is held, so shortcuts never feed
 * the buffer.
 *
 * On a touch device, which has no keyboard to type it on, `?theme=nerv` turns
 * it on. Touch only, so the passphrase stays the one way in on a desktop.
 * The parameter is then dropped from the address: the theme is session-only,
 * so a URL that kept promising it after a reload would be lying. Canonical
 * URLs are built from the path alone, so the parameter never reaches SEO.
 */
const PASSPHRASE = 'nerv'
const URL_PARAM = { key: 'theme', value: 'nerv' } as const

// A primary input that cannot hover and is imprecise: a finger. A tablet with
// a keyboard attached still matches, and still gets the parameter; a laptop
// with a touchscreen does not, because its primary input is the trackpad.
const TOUCH_ONLY = '(hover: none) and (pointer: coarse)'

const isEditable = (target: EventTarget | null) =>
  target instanceof HTMLElement
  && (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))

export default defineNuxtPlugin(() => {
  const { isNerv, toggle } = useNervTheme()

  // The attribute every rule in nerv-theme.css hangs from. Set on <html> so
  // the scrollbar, the selection and the body background follow it too.
  useHead({
    htmlAttrs: {
      'data-theme': () => (isNerv.value ? 'nerv' : undefined),
    },
  })

  // Once hydration has finished, not on `app:mounted`: the page under
  // <Suspense> is still hydrating then, and switching the theme would change
  // the decoration it is comparing against the server's HTML — a mismatch.
  onNuxtReady(() => {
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
