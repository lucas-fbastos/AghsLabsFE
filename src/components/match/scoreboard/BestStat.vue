<script setup>
// A value that turns gold, with an icon, when it is the best in the match.
import { computed } from 'vue'
import { markOf } from '../../../lib/match.js'

const props = defineProps({
  player: { type: Object, required: true },
  /** `kills`, `heroDamage` or `netWorth`. */
  stat: { type: String, required: true },
})
const mark = computed(() => markOf(props.player, props.stat))
</script>

<template>
  <span class="best-stat" :class="mark && 'best-stat-marked'">
    <template v-if="mark"><component :is="mark.icon" class="best-icon" :size="13" aria-hidden="true" /><span class="sr-only">{{ mark.label }}: </span></template><slot />
  </span>
</template>

<style scoped>
.best-stat {
  display: inline-flex;
  align-items: center;
  gap: .25rem;
  white-space: nowrap;
}

.best-stat-marked {
  padding: .05rem .4rem;
  border-radius: 99px;
  background: rgba(245, 200, 76, .15);
  box-shadow: inset 0 0 0 1px rgba(245, 200, 76, .5);
  color: #f5c84c;
}

.best-icon {
  flex: none;
}

@media (prefers-reduced-motion: no-preference) {
  .best-stat-marked {
    animation: best-pop .45s .3s cubic-bezier(.22, 1.6, .36, 1) backwards;
  }
}

@keyframes best-pop {
  from { opacity: 0; transform: scale(.6); }
}
</style>
