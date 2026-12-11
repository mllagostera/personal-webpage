/**
 * The secret NERV theme: typing `nerv` anywhere on the page swaps the palette
 * for one taken from EVA-UI (https://www.ff.bio/ui/evangelion, MIT), and
 * typing it again swaps it back. On touch devices, which have no keyboard to
 * type it on, `?theme=nerv` turns it on instead (see nerv-theme.client.ts).
 *
 * It lasts for the tab: kept in sessionStorage, so it survives reloads —
 * a broken link opened by hand still lands on the NERV 404 — and ends when
 * the tab closes. The server always renders the default theme, so crawlers
 * never see it; the plugin restores the state only once hydration has
 * finished, which keeps it from causing a mismatch.
 */

// Address-bar colour of each theme: `--color-ink-950` in each palette.
const THEME_COLOR = {
  default: '#030712',
  nerv: '#060405',
} as const

export const useNervTheme = () => {
  const isNerv = useState('nerv-theme', () => false)

  // Bumped on every toggle, so the alert replays even when the reader flips
  // the theme twice in a row and the state ends where it started.
  const toggles = useState('nerv-theme-toggles', () => 0)

  // How it was last switched on, so the announcement can tell the reader how
  // to switch it off: type the passphrase again, or close the tab.
  const trigger = useState<'keyboard' | 'url'>('nerv-theme-trigger', () => 'keyboard')

  const toggle = (via: 'keyboard' | 'url' = 'keyboard') => {
    isNerv.value = !isNerv.value
    trigger.value = via
    toggles.value++
  }

  const themeColor = computed(() => (isNerv.value ? THEME_COLOR.nerv : THEME_COLOR.default))

  return { isNerv, toggles, trigger, toggle, themeColor }
}
