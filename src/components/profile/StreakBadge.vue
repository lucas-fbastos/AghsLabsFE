<script setup>
import { computed } from 'vue'
import { Flame, TrendingDown } from '@lucide/vue'
import AnimatedNumber from '../ui/AnimatedNumber.vue'
import { countText, heroStreakText, resultOf, streakNoun } from '../../lib/profile.js'

const props = defineProps({
  streak: { type: Object, default: null },
  /** `lg` is the player's own streak, `sm` a streak with one hero. */
  size: { type: String, default: 'sm' },
})
const won = computed(() => props.streak?.type === 'WIN')
const icon = computed(() => won.value ? Flame : TrendingDown)
const result = computed(() => resultOf(props.streak?.type))
const format = value => countText({ ...props.streak, count: Math.round(value) })
</script>

<template>
  <div v-if="streak?.highlight && size === 'lg'" class="streak" :class="[result.class, won && 'streak-won']">
    <AnimatedNumber v-if="won" :value="streak.count" :format="format" class="streak-count display-font tabular-nums" />
    <span v-else class="streak-count display-font tabular-nums">{{ countText(streak) }}</span>
    <p class="leading-tight">
      <span class="block text-[.95rem] font-bold text-[var(--result)]">{{ streakNoun(streak) }}</span>
      <span class="text-[.78rem] text-[#c5cec8]">in a row</span>
    </p>
    <component :is="icon" :size="24" class="streak-icon" aria-hidden="true" />
  </div>
  <span v-else-if="streak?.highlight" class="hero-streak" :class="[result.class, won && 'hero-streak-won']">
    <component :is="icon" :size="13" aria-hidden="true" />
    <span aria-hidden="true">{{ result.letter }}{{ countText(streak) }}</span>
    <span class="sr-only">{{ heroStreakText(streak) }}</span>
  </span>
</template>

<style scoped>
.streak {
  display: flex;
  min-width: 0;
  align-items: center;
  gap: .6rem;
}

.streak-count {
  color: #fff;
  font-size: var(--streak-size, 3.25rem);
  line-height: .9;
}

.streak-icon {
  flex: none;
  color: var(--result);
}

.streak-won .streak-count {
  text-shadow: 0 0 26px color-mix(in srgb, var(--win) 70%, transparent);
}

.hero-streak {
  display: inline-flex;
  flex: none;
  align-items: center;
  gap: .25rem;
  height: 1.375rem;
  padding: 0 .45rem;
  border-radius: 99px;
  background: color-mix(in srgb, var(--result) 13%, transparent);
  color: var(--result);
  font-size: .75rem;
  font-weight: 700;
  line-height: 1;
  white-space: nowrap;
}

.hero-streak-won {
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--win) 55%, transparent);
}

@media (prefers-reduced-motion: no-preference) {
  .streak-won .streak-icon {
    animation: flame 1.6s ease-in-out infinite;
  }
}

@keyframes flame {
  50% { transform: scale(1.14) rotate(-4deg); }
}
</style>
