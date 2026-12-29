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
    <PlayerCard class="card-page-card" :player="overview.player" :lifetime="lifetime" :hero="overview.favoriteHeroes[0]?.hero" :streak="overview.currentStreak" :form="overview.recentForm" />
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

  .card-page .card-page-card {
    position: sticky;
    top: 1.5rem;
  }
}

@media (min-width: 1200px) {
  .card-page-averages {
    --average-columns: repeat(6, auto);
  }
}
</style>
