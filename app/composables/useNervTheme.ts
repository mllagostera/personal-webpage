/**
 * The secret NERV theme: typing `nerv` anywhere on the page swaps the palette
 * for one taken from EVA-UI (https://www.ff.bio/ui/evangelion, MIT), and
 * typing it again swaps it back.
 *
 * Session-only on purpose: it lives in memory and a reload brings the default
 * theme back. The server always renders the default theme — crawlers and the
 * first paint never see this — so toggling it after hydration cannot cause a
 * mismatch.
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

  const toggle = () => {
    isNerv.value = !isNerv.value
    toggles.value++
  }

  const themeColor = computed(() => (isNerv.value ? THEME_COLOR.nerv : THEME_COLOR.default))

  return { isNerv, toggles, toggle, themeColor }
}
