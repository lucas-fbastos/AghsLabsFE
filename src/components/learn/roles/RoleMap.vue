<script setup>
import { computed } from 'vue'
import RoleFacts from '../RoleFacts.vue'
import { ROLES, roleByKey } from '../../../lib/learn.js'

// Where each role starts on the Radiant side, in percent from the top left.
const SPOTS = {
  carry: { left: 78, top: 88 },
  hard: { left: 46, top: 88 },
  mid: { left: 47, top: 51 },
  offlane: { left: 17, top: 21 },
  soft: { left: 17, top: 45 },
}
const selected = defineModel({ type: String, default: '' })
const role = computed(() => roleByKey(selected.value))
</script>

<template>
  <div class="grid gap-4 md:grid-cols-[minmax(0,26rem)_1fr] md:items-center md:gap-8">
    <div class="lane-map" role="group" aria-label="Roles on the map, playing as Radiant">
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <path d="M0 0H100L0 100Z" fill="#2a1420" />
        <path d="M100 0V100H0Z" fill="#14251d" />
        <path d="M8 14 C34 34 62 60 92 88" stroke="#2c5674" stroke-width="7" fill="none" opacity=".75" />
        <g fill="none" stroke="#c9b48a" stroke-width="2.6" stroke-linecap="round" opacity=".6">
          <path d="M11 82V17Q11 11 17 11H82" /><path d="M18 88H83Q89 88 89 82V18" /><path d="M20 80L80 20" />
        </g>
        <rect x="4" y="82" width="14" height="14" rx="3" fill="#70e2a1" opacity=".75" />
        <rect x="82" y="4" width="14" height="14" rx="3" fill="#ff777d" opacity=".75" />
      </svg>
      <button
        v-for="entry in ROLES"
        :key="entry.key"
        type="button"
        class="lane-spot"
        :style="{ left: `${SPOTS[entry.key].left}%`, top: `${SPOTS[entry.key].top}%` }"
        :aria-pressed="selected === entry.key"
        :aria-label="entry.label"
        @click="selected = entry.key"
      >
        <span class="lane-spot-number display-font">{{ entry.position }}</span>
        <span class="lane-spot-name">{{ entry.key === 'hard' ? 'Dedicated' : entry.label }}</span>
      </button>
    </div>
    <div class="v-panel min-h-64 p-5" aria-live="polite">
      <template v-if="role">
        <p class="display-font mb-2 text-2xl text-white">{{ role.label }}</p>
        <RoleFacts :role="role" />
      </template>
      <p v-else class="text-sm leading-6 muted">Tap a position on the map to see what it does.</p>
    </div>
  </div>
</template>

<style scoped>
.lane-map {
  position: relative;
  width: 100%;
  max-width: 26rem;
  aspect-ratio: 1;
  margin-inline: auto;
}

.lane-map svg {
  width: 100%;
  height: 100%;
  border: 2px solid rgba(255, 255, 255, .16);
  border-radius: .3rem 1.1rem;
}

.lane-spot {
  position: absolute;
  display: grid;
  justify-items: center;
  gap: .15rem;
  min-width: 3rem;
  transform: translate(-50%, -50%);
}

.lane-spot-number {
  display: grid;
  width: 2.75rem;
  height: 2.75rem;
  place-items: center;
  border: 2px solid var(--accent-bright);
  border-radius: 50%;
  background: #1b1026;
  color: #fff;
  font-size: 1.3rem;
  box-shadow: 0 4px 14px #000;
  transition: background-color .2s, color .2s;
}

.lane-spot[aria-pressed='true'] .lane-spot-number {
  background: var(--accent);
  color: #08000b;
}

.lane-spot:focus-visible {
  outline: none;
}

.lane-spot:focus-visible .lane-spot-number {
  outline: 2px solid #fff;
  outline-offset: 3px;
}

.lane-spot-name {
  padding: 0 .35rem;
  border-radius: .25rem;
  background: rgba(8, 5, 12, .85);
  color: #fff;
  font-size: .75rem;
  font-weight: 700;
  white-space: nowrap;
}
</style>
