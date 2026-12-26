<script setup>
import { computed } from 'vue'

const props = defineProps({ player: { type: Object, required: true } })
const proName = computed(() => props.player.name === props.player.personaName ? null : props.player.name)
</script>

<template>
  <p v-if="player.pro || (proName && player.personaName) || player.teamName" class="flex min-w-0 items-center gap-2 text-[.78rem] text-[#c5cec8] sm:text-sm">
    <span v-if="player.pro" class="shrink-0 rounded-full border border-[var(--accent-border)] bg-[var(--accent-soft)] px-2 py-1 text-[.6875rem] leading-none font-bold tracking-[.08em] text-[#f3b4ff] uppercase">Pro</span>
    <b v-if="proName && player.personaName" class="max-w-[60%] shrink-0 truncate">{{ proName }}</b>
    <span v-if="player.teamName" class="truncate">{{ player.teamName }}</span>
  </p>
</template>
