<script setup>
import { computed } from 'vue'
import { ArrowDown, ArrowUp } from '@lucide/vue'
import { deltaOf } from '../../lib/profile.js'

const props = defineProps({ change: { type: Number, default: null } })
const delta = computed(() => deltaOf(props.change))
</script>

<template>
  <span v-if="delta" class="inline-flex items-center gap-1 whitespace-nowrap" :class="delta.direction === 'up' ? 'win-text' : 'text-[#c5cec8]'">
    <component :is="delta.direction === 'up' ? ArrowUp : ArrowDown" v-if="delta.direction" :size="13" aria-hidden="true" />
    <span v-if="delta.direction" class="sr-only">{{ delta.direction }} </span>{{ delta.text }}
  </span>
</template>
