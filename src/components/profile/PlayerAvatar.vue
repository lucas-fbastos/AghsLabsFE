<script setup>
import { ref, watch } from 'vue'
import { UserRound } from '@lucide/vue'
import { imageUrl } from '../../lib/dota.js'

const props = defineProps({ player: { type: Object, required: true } })
const failed = ref(false)
watch(() => props.player.avatarFull, () => { failed.value = false })
</script>

<template>
  <img v-if="imageUrl(player.avatarFull) && !failed" :src="imageUrl(player.avatarFull)" alt="" class="versus-avatar profile-avatar object-cover" @error="failed = true" />
  <span v-else class="versus-avatar profile-avatar grid place-items-center bg-[#1c1926]"><UserRound :size="28" aria-hidden="true" /></span>
</template>

<style scoped>
.profile-avatar {
  flex: none;
  width: var(--avatar-size, 64px);
  height: var(--avatar-size, 64px);
}
</style>
