<script lang="ts" setup>
/**
 * The alert plate that confirms the NERV theme toggling on or off.
 *
 * Two layers, as everywhere else on the site: the plate itself is decoration
 * and `aria-hidden`, and a permanent live region beside it announces the same
 * in plain words. The region is never unmounted, because a live region that
 * appears together with its text is not reliably announced.
 */
const VISIBLE_FOR = 4000

const { isNerv, toggles, trigger } = useNervTheme()

const announcement = computed(() => {
  if (!isNerv.value) return 'nervThemeOff'
  return trigger.value === 'url' ? 'nervThemeOnUrl' : 'nervThemeOn'
})

const isVisible = ref(false)
let timer: ReturnType<typeof setTimeout> | undefined

watch(toggles, () => {
  clearTimeout(timer)
  isVisible.value = true
  timer = setTimeout(() => { isVisible.value = false }, VISIBLE_FOR)
})

onBeforeUnmount(() => clearTimeout(timer))
</script>

<template>
  <div class="sr-only" role="status" aria-live="polite">
    <template v-if="toggles">{{ $t(announcement) }}</template>
  </div>

  <Transition name="nerv-alert">
    <!-- Above the navbar (z-50) and the route loader (z-55), below the
         contact modal (z-60). Clicks pass through: it only confirms. -->
    <div
      v-if="isVisible"
      :key="toggles"
      class="nerv-alert pointer-events-none fixed left-1/2 top-20 z-[56] w-[min(92vw,30rem)] -translate-x-1/2"
      :class="isNerv ? 'nerv-alert--engaged' : 'nerv-alert--nominal'"
      aria-hidden="true"
    >
      <div class="nerv-alert__stripes" />
      <div class="px-5 py-4 flex items-center gap-4">
        <span class="nerv-alert__hex" />
        <div class="min-w-0">
          <p class="nerv-alert__title font-display font-extrabold uppercase leading-none tracking-[0.08em] text-[clamp(1.5rem,6vw,2.25rem)]">
            {{ isNerv ? 'Pattern blue' : 'Pattern: nominal' }}
          </p>
          <p class="mt-2 text-[11px] uppercase tracking-[0.2em] text-muted">
            {{ isNerv ? 'MAGI · CASPER · BALTHASAR · MELCHIOR — angel detected' : 'MAGI · stand-down · all systems green' }}
          </p>
        </div>
      </div>
      <div class="nerv-alert__stripes" />
    </div>
  </Transition>
</template>

<style scoped>
.nerv-alert {
  --nerv-alert-tone: #e31c18;
  background: #060405;
  border: 2px solid var(--nerv-alert-tone);
  box-shadow: 0 0 14px rgb(227 28 24 / 0.55), 0 24px 48px rgb(0 0 0 / 0.6);
  color: var(--nerv-alert-tone);
}

.nerv-alert--nominal {
  --nerv-alert-tone: #5ee39b;
  box-shadow: 0 0 14px rgb(94 227 155 / 0.4), 0 24px 48px rgb(0 0 0 / 0.6);
}

.nerv-alert__title {
  text-shadow: 0 0 14px currentColor;
}

/* Hazard tape along both edges of the plate. */
.nerv-alert__stripes {
  height: 8px;
  background: repeating-linear-gradient(
    -45deg,
    var(--nerv-alert-tone) 0 8px,
    transparent 8px 16px
  );
  opacity: 0.85;
}

.nerv-alert__hex {
  flex-shrink: 0;
  width: 2.5rem;
  aspect-ratio: 1 / 1.1547;
  background: var(--nerv-alert-tone);
  clip-path: polygon(50% 0, 100% 25%, 100% 75%, 50% 100%, 0 75%, 0 25%);
}

/* Two flashes at 2.5 Hz, under EVA-UI's 3 Hz ceiling for alert flashes and
   well clear of the WCAG three-flashes-per-second threshold. The global
   reduced-motion rule in main.css collapses it to a single, still frame. */
.nerv-alert--engaged {
  animation: nerv-alert-flash 400ms steps(1) 2;
}

@keyframes nerv-alert-flash {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.35; }
}

.nerv-alert-enter-active,
.nerv-alert-leave-active {
  transition: opacity 0.25s ease, transform 0.25s ease;
}

.nerv-alert-enter-from,
.nerv-alert-leave-to {
  opacity: 0;
  /* `transform`, not `translate`: the latter carries the -50% centring. */
  transform: translateY(-8px);
}
</style>
