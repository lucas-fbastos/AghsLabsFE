<script setup>
import AnimatedNumber from '../ui/AnimatedNumber.vue'

defineProps({ team: { type: Object, required: true } })
</script>

<template>
  <span v-if="team.score != null" class="display-font leading-none tabular-nums" :style="{ color: team.side.color }">
    <span class="sr-only">{{ team.side.label }} kills: </span>
    <AnimatedNumber :value="team.score" />
  </span>
</template>
