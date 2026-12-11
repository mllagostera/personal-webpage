/**
 * Listens for the passphrase that toggles the NERV theme (see useNervTheme).
 *
 * Keystrokes are ignored while the reader is typing into a field — writing
 * "nerv" in the contact form must not repaint the page — and whenever a
 * modifier is held, so shortcuts never feed the buffer.
 */
const PASSPHRASE = 'nerv'

const isEditable = (target: EventTarget | null) =>
  target instanceof HTMLElement
  && (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))

export default defineNuxtPlugin((nuxtApp) => {
  const { isNerv, toggle } = useNervTheme()

  // The attribute every rule in nerv-theme.css hangs from. Set on <html> so
  // the scrollbar, the selection and the body background follow it too.
  useHead({
    htmlAttrs: {
      'data-theme': () => (isNerv.value ? 'nerv' : undefined),
    },
  })

  nuxtApp.hook('app:mounted', () => {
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
