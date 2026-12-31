<script setup>
import LikeButton from '../match/LikeButton.vue'
import HeroIcon from '../ui/HeroIcon.vue'

/** Both lineups facing each other, with the winner on the left and the player's own hero circled. */
defineProps({ entries: { type: Array, required: true } })
</script>

<template>
  <ol class="grid gap-3">
    <li v-for="entry in entries" :key="entry.matchId" class="relative min-w-0">
      <RouterLink :to="entry.to" class="lineups v-panel" :aria-label="entry.label">
        <span v-if="!entry.teams" class="block pr-10">
          <span class="block truncate text-[.95rem] font-bold text-[#f1f1eb] tabular-nums">Match #{{ entry.matchId }}</span>
          <span class="block text-xs text-[#aab4b1]">{{ entry.loading ? 'Loading details…' : 'Details aren’t available yet' }}</span>
        </span>
        <template v-else>
          <span class="block truncate pr-10 text-sm font-bold" :class="entry.resultClass">{{ entry.result }}</span>
          <span class="lineups-teams">
            <span v-for="(team, position) in entry.teams" :key="team.side.label" class="lineups-heroes" :class="[position ? 'lineups-right' : 'lineups-left', entry.winner && !team.winner && 'lineups-lost']" :style="{ '--side': team.side.color }">
              <span v-for="(player, slot) in team.players" :key="slot" class="lineups-hero" :class="player.own && 'lineups-own'"><HeroIcon :hero="player.hero" class="size-full object-contain" /></span>
            </span>
            <span class="lineups-score display-font tabular-nums">
              <span :style="{ color: entry.teams[0].side.color }">{{ entry.teams[0].score ?? '—' }}</span>
              <span class="text-base text-white/35">–</span>
              <span :style="{ color: entry.teams[1].side.color }">{{ entry.teams[1].score ?? '—' }}</span>
            </span>
          </span>
          <span class="block truncate text-xs text-[#aab4b1]">{{ entry.details }}</span>
        </template>
      </RouterLink>
      <LikeButton :match-id="entry.matchId" class="absolute top-0.5 right-0.5" />
    </li>
  </ol>
</template>

<style scoped>
.lineups {
  display: block;
  min-height: 4.5rem;
  padding: .7rem .85rem;
  transition: border-color .2s;
}

.lineups:focus-visible {
  outline: 2px solid var(--accent-bright);
  outline-offset: 2px;
}

@media (hover: hover) {
  .lineups:hover {
    border-color: var(--accent-border);
  }
}

.lineups:active {
  border-color: var(--accent-bright);
}

.lineups-teams {
  display: grid;
  grid-template-areas: 'left score right';
  grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
  align-items: center;
  gap: .6rem;
  margin: .6rem 0 .55rem;
}

.lineups-heroes {
  display: flex;
  gap: 3px;
  padding-bottom: .35rem;
  border-bottom: 2px solid var(--side);
}

.lineups-left {
  grid-area: left;
}

.lineups-right {
  grid-area: right;
  justify-content: flex-end;
}

.lineups-lost .lineups-hero:not(.lineups-own) {
  opacity: .6;
}

.lineups-hero {
  flex: 0 1 2rem;
  min-width: 0;
  aspect-ratio: 1;
}

/* Drawn outside the icon, so it does not get smaller. */
.lineups-own {
  border-radius: 999px;
  background: var(--accent-soft);
  box-shadow: 0 0 0 2px var(--accent-bright);
}

.lineups-score {
  display: flex;
  grid-area: score;
  align-items: baseline;
  gap: .25rem;
  font-size: 1.4rem;
  line-height: 1;
}
</style>
