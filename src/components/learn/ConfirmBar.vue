<script setup>
import { ArrowRight } from '@lucide/vue'

/** Stays in view while the player scrolls, so the action never sits below a long list. */
defineProps({
  name: { type: String, default: '' },
  busy: { type: Boolean, default: false },
})
defineEmits(['confirm'])
</script>

<template>
  <div v-if="name" class="confirm-bar">
    <button type="button" class="primary-button w-full sm:w-auto sm:min-w-72" :disabled="busy" @click="$emit('confirm')">
      <span class="font-bold">{{ busy ? 'Saving…' : `Learn ${name}` }}</span><ArrowRight :size="18" aria-hidden="true" />
    </button>
  </div>
</template>

<style scoped>
.confirm-bar {
  position: sticky;
  z-index: 20;
  bottom: max(.75rem, env(safe-area-inset-bottom));
  display: flex;
  justify-content: center;
  margin-top: 1.25rem;
}

.confirm-bar > button {
  box-shadow: 0 10px 34px #000, 0 0 24px rgba(217, 70, 255, .3);
}
</style>
