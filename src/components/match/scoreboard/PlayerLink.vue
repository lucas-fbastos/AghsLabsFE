<script setup>
// Hero art and names. Links to the profile when the account is public.
import { RouterLink } from 'vue-router'
import { displayName } from '../../../lib/dota.js'
import HeroFrame from '../../ui/HeroFrame.vue'

defineProps({ player: { type: Object, required: true } })
</script>

<template>
  <component :is="player.accountId ? RouterLink : 'div'" :to="player.accountId ? `/players/${player.accountId}` : undefined" class="player-link">
    <HeroFrame :hero="player.hero" class="player-link-art" />
    <span class="min-w-0">
      <span class="player-link-name">{{ displayName(player) }}</span>
      <span class="player-link-hero">{{ player.hero?.localizedName || 'Unknown hero' }}<template v-if="player.level"> · Lvl {{ player.level }}</template></span>
      <slot />
    </span>
  </component>
</template>

<style scoped>
.player-link {
  display: grid;
  grid-template-columns: var(--link-art, 4.6rem) minmax(0, 1fr);
  align-items: center;
  gap: var(--link-gap, .7rem);
  min-width: 0;
  min-height: 2.75rem;
}

.player-link-art {
  --frame-base: var(--link-art-height, 3.7rem);
  --frame-accent: var(--side);
}

.player-link-name,
.player-link-hero {
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.player-link-name {
  color: #f4f1e7;
  font-size: var(--link-name, .95rem);
  font-weight: 700;
  line-height: 1.3;
}

.player-link-hero {
  color: #aab4b1;
  font-size: var(--link-hero, .75rem);
  font-weight: 500;
}

a.player-link:active .player-link-name {
  color: var(--accent-bright);
}

@media (hover: hover) {
  a.player-link:hover .player-link-name {
    color: var(--accent-bright);
  }
}

a.player-link:focus-visible {
  border-radius: .3rem;
  outline: 2px solid var(--accent-bright);
  outline-offset: 2px;
}
</style>
