<script setup>
import { computed, ref, watch } from 'vue'
import { UserRound } from '@lucide/vue'
import { imageUrl } from '../lib/dota.js'

/** Avatar, name and team of a professional player, with a link to the profile. */
const props = defineProps({ player: { type: Object, required: true } })
const name = computed(() => props.player.personaName || `Account ${props.player.accountId}`)
const team = computed(() => props.player.teamTag || props.player.teamName || 'Professional player')
const avatar = computed(() => imageUrl(props.player.avatarFull))
const failed = ref(false)
watch(avatar, () => { failed.value = false })
</script>

<template>
  <div class="flex min-w-0 items-center gap-3">
    <img v-if="avatar && !failed" :src="avatar" :alt="name" class="size-14 shrink-0 rounded-xl object-cover" loading="lazy" @error="failed = true" />
    <span v-else class="grid size-14 shrink-0 place-items-center rounded-xl bg-[#d946ff]/10 text-[#d946ff]">
      <UserRound :size="25" aria-hidden="true" />
    </span>
    <div class="min-w-0">
      <p class="display-font truncate text-xl text-[#f6f1e5]">{{ name }}</p>
      <p class="mt-1 truncate text-xs muted">{{ team }}</p>
      <RouterLink
        :to="`/players/${player.accountId}`"
        class="pointer-events-auto mt-2 inline-flex items-center rounded-full border border-[#d946ff]/45 bg-[#d946ff]/10 px-2.5 py-1 text-[.62rem] font-bold text-[#ea73ff] transition hover:border-[#ea73ff] hover:bg-[#d946ff]/20 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d946ff]"
      >
        View player profile<span class="sr-only">: {{ name }}</span>
      </RouterLink>
    </div>
  </div>
</template>
