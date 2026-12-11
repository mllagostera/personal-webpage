<script lang="ts" setup>
/**
 * The NERV 404's centrepiece: the three MAGI deliberate, then reject the
 * route one after another.
 *
 * Pure CSS: each panel blinks "deliberating" until its verdict lands, staggered
 * by `--magi-delay`. The deliberation is decoration only — screen readers get
 * the list of verdicts and the result straight away. Under reduced motion the
 * verdicts are simply there.
 *
 * The animations start when the element is first displayed, so toggling the
 * theme on the error page replays the vote.
 */
const MAGI = ['MELCHIOR·1', 'BALTHASAR·2', 'CASPER·3']

// When the first verdict lands, and the gap to each next one.
const FIRST_VERDICT = 700
const VERDICT_GAP = 450

const delay = (index: number) => `${FIRST_VERDICT + index * VERDICT_GAP}ms`
</script>

<template>
  <div class="magi">
    <ul class="magi-panels" :aria-label="$t('nervMagiLabel')">
      <li
        v-for="(name, index) in MAGI"
        :key="name"
        class="magi-panel"
        :style="{ '--magi-delay': delay(index) }"
      >
        <span class="magi-name">{{ name }}</span>
        <span class="magi-status">
          <span class="magi-deliberating" aria-hidden="true">{{ $t('nervMagiDeliberating') }}</span>
          <span class="magi-verdict">{{ $t('nervMagiRejected') }}</span>
        </span>
      </li>
    </ul>
    <p class="magi-result" :style="{ '--magi-delay': delay(MAGI.length) }">
      {{ $t('nervMagiResult') }}
    </p>
  </div>
</template>

<style scoped>
.magi {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.9rem;
  width: min(680px, 100%);
  margin: clamp(1.5rem, 4vw, 2.5rem) auto;
}

.magi-panels {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: clamp(0.4rem, 2vw, 1rem);
  width: 100%;
}

/* Cut corners rather than a radius: the console look of the rest of the
   theme. The clip also trims the border at the corners, on purpose. */
.magi-panel {
  --magi-cut: 10px;
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
  padding: 0.75rem 0.5rem;
  border: 1px solid var(--color-primary-500);
  background: var(--color-panel);
  clip-path: polygon(
    var(--magi-cut) 0, 100% 0, 100% calc(100% - var(--magi-cut)),
    calc(100% - var(--magi-cut)) 100%, 0 100%, 0 var(--magi-cut)
  );
  animation: magi-panel-reject 200ms ease-out var(--magi-delay) forwards;
}

.magi-name {
  font-family: var(--font-mono);
  font-size: clamp(0.6rem, 2.4vw, 0.75rem);
  letter-spacing: 0.12em;
  color: var(--color-primary-400);
}

/* Both states share one box: the verdict lands on top of the deliberation. */
.magi-status {
  position: relative;
  display: grid;
  place-items: center;
  min-height: 2rem;
  font-family: var(--font-mono);
  font-size: clamp(0.6rem, 2.4vw, 0.8rem);
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

/* 250 ms on, 250 ms off: two blinks a second, under EVA-UI's 3 Hz ceiling. */
.magi-deliberating {
  color: var(--color-muted);
  animation: magi-blink 500ms steps(1) infinite;
}

.magi-verdict {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  background: var(--color-running);
  color: var(--color-ink-950);
  opacity: 0;
  animation: magi-land 200ms ease-out var(--magi-delay) forwards;
}

.magi-result {
  font-family: var(--font-mono);
  font-size: 0.7rem;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: var(--color-running);
  opacity: 0;
  animation: magi-land 300ms ease-out var(--magi-delay) forwards;
}

@keyframes magi-blink {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.2; }
}

@keyframes magi-land {
  to { opacity: 1; }
}

@keyframes magi-panel-reject {
  to {
    border-color: var(--color-running);
    box-shadow: inset 0 0 18px color-mix(in srgb, var(--color-running) 35%, transparent);
  }
}

/* The global reduced-motion rule shortens durations but leaves delays alone,
   so without this the verdicts would still wait their turn. */
@media (prefers-reduced-motion: reduce) {
  .magi-panel,
  .magi-verdict,
  .magi-result {
    animation-delay: 0s;
  }
}
</style>
