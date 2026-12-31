<script setup>
import { ref, useTemplateRef } from 'vue'
import AverageTiles from '../AverageTiles.vue'
import HeroStats from '../HeroStats.vue'
import MatchList from '../MatchList.vue'
import MomentumRun from '../MomentumRun.vue'
import ProfileHeader from '../ProfileHeader.vue'
import RecordTiles from '../RecordTiles.vue'

defineProps({
  overview: { type: Object, required: true },
  lifetime: { type: Object, default: null },
})
const list = useTemplateRef('list')
const selected = ref(null)
function jump(index) {
  selected.value = index
  list.value.jumpTo(index)
}
</script>

<template>
  <div>
    <ProfileHeader :player="overview.player" :lifetime="lifetime" />
    <MomentumRun v-if="overview.matches.length" class="mt-2.5" :matches="overview.matches" :form="overview.recentForm" :streak="overview.currentStreak" :selected="selected" @select="jump" />
    <div class="feed-body">
      <div v-if="$slots.learning || $slots.default" class="feed-top"><slot name="learning" /><slot /></div>
      <MatchList ref="list" :matches="overview.matches" layout="cards" class="feed-main min-w-0" />
      <div class="feed-side">
        <HeroStats :best="overview.bestHeroes" :favorites="overview.favoriteHeroes" :min-games="overview.bestHeroesMinGames" layout="rings" class="feed-heroes" />
        <RecordTiles :records="overview.records" />
        <AverageTiles :averages="overview.averages" :window-matches="overview.windowMatches" />
      </div>
    </div>
  </div>
</template>

<style scoped>
.feed-top {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 2.25rem;
}

.feed-body {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 2.25rem;
  margin-top: 1.4rem;
}

.feed-side {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  align-content: start;
  gap: 2.25rem;
}

@media (min-width: 640px) and (max-width: 1099px) {
  .feed-side {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .feed-heroes {
    grid-column: 1 / -1;
  }
}

@media (min-width: 1100px) {
  .feed-body {
    grid-template-rows: auto 1fr;
    grid-template-columns: minmax(0, 1fr) 22.5rem;
    align-items: start;
  }

  /* Phones show this first; here it heads the side column. */
  .feed-top {
    grid-area: 1 / 2;
  }

  .feed-main {
    grid-area: 1 / 1 / 3 / 2;
  }

  .feed-side {
    grid-column: 2;
  }
}
</style>
