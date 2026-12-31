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
    <ProfileHeader :player="overview.player" :lifetime="lifetime" compact />
    <MomentumRun v-if="overview.matches.length" class="mt-2.5" :matches="overview.matches" :form="overview.recentForm" :streak="overview.currentStreak" :selected="selected" @select="jump" />
    <div class="momentum-body">
      <div v-if="$slots.learning || $slots.default" class="momentum-top"><slot name="learning" /><slot /></div>
      <div class="momentum-main">
        <MatchList ref="list" :matches="overview.matches" layout="rail" />
        <AverageTiles :averages="overview.averages" :window-matches="overview.windowMatches" />
      </div>
      <div class="momentum-side">
        <RecordTiles :records="overview.records" />
        <HeroStats :best="overview.bestHeroes" :favorites="overview.favoriteHeroes" :min-games="overview.bestHeroesMinGames" layout="frames" />
      </div>
    </div>
  </div>
</template>

<style scoped>
.momentum-top {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 2.25rem;
}

.momentum-body {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 2.25rem;
  margin-top: 1.4rem;
}

.momentum-main,
.momentum-side {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  align-content: start;
  gap: 2.25rem;
}

@media (min-width: 640px) and (max-width: 1099px) {
  .momentum-side {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (min-width: 1100px) {
  .momentum-body {
    grid-template-rows: auto 1fr;
    grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
    align-items: start;
  }

  /* Phones show this first; here it heads the side column. */
  .momentum-top {
    grid-area: 1 / 2;
  }

  .momentum-main {
    grid-area: 1 / 1 / 3 / 2;
  }

  .momentum-side {
    grid-column: 2;
  }
}
</style>
