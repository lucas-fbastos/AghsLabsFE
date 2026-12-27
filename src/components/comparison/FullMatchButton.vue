<script setup>
import { Download, LoaderCircle, RefreshCw } from '@lucide/vue'

defineProps({
  name: { type: String, required: true },
  job: { type: Object, default: null },
})
defineEmits(['request'])
</script>

<template>
  <div class="min-w-0 max-w-full">
    <!-- aria-disabled instead of disabled, so keyboard focus is not lost while the match is parsed. -->
    <button
      type="button"
      class="ghost-button min-h-11 max-w-full text-left text-xs font-bold focus-visible:outline-2 focus-visible:outline-[var(--accent-bright)] aria-disabled:cursor-wait aria-disabled:opacity-70"
      :aria-disabled="Boolean(job?.active)"
      @click="!job?.active && $emit('request')"
    >
      <LoaderCircle v-if="job?.active" :size="15" class="shrink-0 animate-spin motion-reduce:animate-none" aria-hidden="true" />
      <RefreshCw v-else-if="job" :size="15" class="shrink-0" aria-hidden="true" />
      <Download v-else :size="15" class="shrink-0" aria-hidden="true" />
      <span class="min-w-0 truncate">{{ job?.active ? 'Getting full match' : job ? 'Try again' : 'Get full match' }} · {{ name }}</span>
    </button>
    <p role="status" class="sr-only">{{ job?.active ? `Getting the full match for ${name}. This can take a few minutes.` : '' }}</p>
    <p v-if="job?.message" role="alert" class="max-w-xs pt-2 text-xs leading-5 text-[#e9a293]">{{ job.message }}</p>
  </div>
</template>
