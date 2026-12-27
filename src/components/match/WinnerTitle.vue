<script setup>
import { Trophy } from '@lucide/vue'

defineProps({
  team: { type: Object, required: true },
})
</script>

<template>
  <div>
    <p class="winner-label">
      <Trophy v-if="team.winner" :size="17" aria-hidden="true" />{{ team.winner ? 'Winner' : 'No result recorded' }}<template v-if="team.name"> · {{ team.side.label }}</template>
    </p>
    <h1 class="winner-name" :class="team.side.class">{{ team.title }}</h1>
  </div>
</template>

<style scoped>
.winner-label {
  display: inline-flex;
  align-items: center;
  gap: .4rem;
  color: #f4f1e7;
  font-size: .8rem;
  font-weight: 700;
}

.winner-label svg {
  color: #f5c84c;
}

.winner-name {
  overflow-wrap: anywhere;
  font-size: clamp(2.1rem, 1.5rem + 2.9vw, 4.2rem);
  line-height: 1.02;
  text-shadow: 0 2px 14px #0c0a12, 0 0 4px #0c0a12;
  text-wrap: balance;
}
</style>
