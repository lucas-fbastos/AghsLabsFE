<script setup>
import { computed, ref, watch } from 'vue'
import { heroIconUrl } from '../../lib/dota.js'

/** Decorative minimap icon. Shows nothing for a hero released after the icons were downloaded. */
const props = defineProps({ hero: { type: Object, default: null } })
const source = computed(() => heroIconUrl(props.hero))
const failed = ref(false)
watch(source, () => { failed.value = false })
</script>

<template>
  <img v-if="source && !failed" :src="source" alt="" @error="failed = true" />
</template>
