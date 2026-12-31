<script setup>
import AverageTiles from '../AverageTiles.vue'
import HeroStats from '../HeroStats.vue'
import MatchList from '../MatchList.vue'
import PlayerCard from '../PlayerCard.vue'
import RecordTiles from '../RecordTiles.vue'

defineProps({
  overview: { type: Object, required: true },
  lifetime: { type: Object, default: null },
})
</script>

<template>
  <div class="card-page">
    <div class="card-page-side" :class="{ 'card-page-side-tall': $slots.learning }">
      <PlayerCard :player="overview.player" :lifetime="lifetime" :hero="overview.favoriteHeroes[0]?.hero" :streak="overview.currentStreak" :form="overview.recentForm" />
      <slot name="learning" />
    </div>
    <div class="card-page-body">
      <slot />
      <MatchList :matches="overview.matches" layout="panel" />
      <HeroStats :best="overview.bestHeroes" :favorites="overview.favoriteHeroes" :min-games="overview.bestHeroesMinGames" layout="bars" split />
      <RecordTiles :records="overview.records" />
      <AverageTiles class="card-page-averages" :averages="overview.averages" :window-matches="overview.windowMatches" />
    </div>
  </div>
</template>

<style scoped>
.card-page {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 1.5rem;
}

.card-page-side {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 1.5rem;
}

/* On one column, what follows is the next section, not the rest of the card. */
.card-page:has(> .card-page-side-tall) {
  row-gap: 2.25rem;
}

.card-page-body {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 2.25rem;
}

@media (min-width: 1024px) {
  .card-page {
    grid-template-columns: 24.5rem minmax(0, 1fr);
    align-items: start;
    gap: 2.5rem;
  }

  .card-page-side {
    position: sticky;
    top: 1.5rem;
  }
}

/* With Learning below the card, a short window could not show the end of a pinned column. */
@media (min-width: 1024px) and (max-height: 999px) {
  .card-page-side-tall {
    position: static;
  }
}

@media (min-width: 1200px) {
  .card-page-averages {
    --average-columns: repeat(6, auto);
  }
}
</style>
