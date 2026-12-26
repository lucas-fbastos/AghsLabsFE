<script setup>
import { computed } from 'vue'
import { Medal, Trophy } from '@lucide/vue'
import PlayerAvatar from './PlayerAvatar.vue'
import PlayerMeta from './PlayerMeta.vue'
import SteamLink from './SteamLink.vue'
import { displayName, number } from '../../lib/dota.js'
import { percent, rankName } from '../../lib/profile.js'

const props = defineProps({
  player: { type: Object, required: true },
  lifetime: { type: Object, default: null },
  compact: { type: Boolean, default: false },
})
const rank = computed(() => rankName(props.player.rankTier))
</script>

<template>
  <header class="profile-header" :class="{ 'profile-header-compact': compact, 'profile-header-short': !rank && !lifetime }">
    <PlayerAvatar :player="player" />
    <div class="min-w-0 flex-1 pr-1.5">
      <h1 class="display-font truncate text-[1.4rem] leading-[1.2] text-[#f4f1e7] sm:text-[2.1rem]">{{ displayName(player) }}</h1>
      <PlayerMeta :player="player" class="mt-1.5" />
      <div class="flex flex-wrap gap-x-5 text-[.78rem] text-[#c5cec8] sm:text-sm">
        <p v-if="rank" class="mt-1.5 flex items-center gap-2 whitespace-nowrap">
          <Medal :size="15" class="gold shrink-0" aria-hidden="true" />
          <span>{{ rank }}<template v-if="player.leaderboardRank != null"> #{{ player.leaderboardRank }}</template></span>
        </p>
        <p v-if="lifetime" class="mt-1.5 flex items-center gap-2 whitespace-nowrap tabular-nums">
          <Trophy :size="15" class="gold shrink-0" aria-hidden="true" />
          <span><b>{{ percent(lifetime.winRate) }}</b> · {{ number(lifetime.wins) }}–{{ number(lifetime.losses) }} <span class="muted">all modes</span></span>
        </p>
      </div>
    </div>
    <SteamLink :url="player.profileUrl" class="profile-header-steam" />
  </header>
</template>

<style scoped>
.profile-header {
  position: relative;
  display: flex;
  align-items: center;
  gap: .9rem;
  padding: .9rem .5rem 1.05rem .85rem;
  background: linear-gradient(120deg, color-mix(in srgb, var(--accent) 34%, #0c0a12), #12111b 75%);
  clip-path: polygon(0 0, 100% 0, 100% 88%, 0 100%);
}

.profile-header-compact {
  --avatar-size: 52px;
  padding: .65rem .5rem .85rem .75rem;
}

.profile-header-steam {
  position: absolute;
  right: .2rem;
  bottom: .8rem;
}

/* With only the name to show there is no free corner, so the link gets its own space. */
.profile-header-short .profile-header-steam {
  position: static;
}

@media (min-width: 640px) {
  .profile-header {
    --avatar-size: 88px;
    gap: 1.4rem;
    padding: 1.4rem 1.5rem 1.7rem;
  }

  .profile-header-compact {
    --avatar-size: 64px;
    padding: .9rem 1.2rem 1.1rem;
  }
}
</style>
