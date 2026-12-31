<script setup>
import { onBeforeUnmount, watch } from 'vue'
import { useLikedMatches } from '../../composables/useLikedMatches.js'

/** Says that a heart did not work, wherever on the site it was clicked. */
const { failure, dismissFailure } = useLikedMatches()
let timer
watch(failure, (message) => {
  clearTimeout(timer)
  if (message) timer = setTimeout(dismissFailure, 6000)
})
onBeforeUnmount(() => clearTimeout(timer))
</script>

<template>
  <div role="alert" class="pointer-events-none fixed inset-x-4 bottom-20 z-50 flex justify-center">
    <p v-if="failure" class="rounded-xl border border-[#ff3b4e]/60 bg-[#0c0a12] px-4 py-3 text-sm text-[#f4f1e7] shadow-[0_10px_30px_#000]">{{ failure }}</p>
  </div>
</template>
