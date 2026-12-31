<script setup>
import PlayerAvatar from '../../profile/PlayerAvatar.vue'
import HeroIcon from '../../ui/HeroIcon.vue'

/** The hero icon or avatar of a group from `groupWins`. */
defineProps({ group: { type: Object, required: true } })
</script>

<template>
  <PlayerAvatar v-if="group.player" :player="group.player" class="group-mark" />
  <HeroIcon v-else :hero="group.hero" class="size-8 shrink-0" />
</template>

<style scoped>
.group-mark {
  --avatar-size: 2rem;
}
</style>
