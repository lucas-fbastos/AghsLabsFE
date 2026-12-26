<script setup>
import { ExternalLink } from '@lucide/vue'

defineProps({ url: { type: String, default: null } })
</script>

<template>
  <a
    v-if="url?.startsWith('https://')"
    :href="url"
    target="_blank"
    rel="noopener noreferrer"
    aria-label="Steam profile, opens in a new tab"
    class="grid size-11 shrink-0 place-items-center rounded-lg text-[#e6dbe9] active:bg-white/15 focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-[var(--accent-bright)]"
  >
    <ExternalLink :size="18" aria-hidden="true" />
  </a>
</template>
