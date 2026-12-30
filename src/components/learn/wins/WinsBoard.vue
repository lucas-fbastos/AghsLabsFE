<script setup>
import MatchRow from '../../profile/MatchRow.vue'
import PlayerAvatar from '../../profile/PlayerAvatar.vue'
import { displayName } from '../../../lib/dota.js'
import { winKey } from '../../../lib/learn.js'

defineProps({
  wins: { type: Array, required: true },
  /** What picking a win does, see `MatchRow`. */
  actionFor: { type: Function, required: true },
})
defineEmits(['select'])
</script>

<template>
  <ol class="board v-panel">
    <li v-for="win in wins" :key="winKey(win)" class="board-row">
      <RouterLink :to="`/players/${win.player.accountId}`" class="board-player" :aria-label="`${displayName(win.player)}. Open profile.`">
        <PlayerAvatar :player="win.player" />
        <span class="min-w-0">
          <span class="block truncate text-sm font-bold text-[#f1f1eb]">{{ displayName(win.player) }}</span>
          <span v-if="win.player.teamName" class="block truncate text-xs text-[#aab4b1]">{{ win.player.teamName }}</span>
        </span>
      </RouterLink>
      <div class="board-match"><MatchRow :match="win.match" :show-mark="false" show-farm :action="actionFor(win)" @select="$emit('select', win)" /></div>
    </li>
  </ol>
</template>

<style scoped>
.board {
  container: board / inline-size;
}

.board-row + .board-row {
  border-top: 1px solid rgba(255, 255, 255, .09);
}

.board-player {
  --avatar-size: 2.25rem;
  display: flex;
  min-width: 0;
  min-height: 3rem;
  align-items: center;
  gap: .75rem;
  padding: .5rem .9rem 0;
}

.board-player:focus-visible {
  outline: 2px solid var(--accent-bright);
  outline-offset: -3px;
}

@media (hover: hover) {
  .board-player:hover {
    background-color: rgba(255, 255, 255, .04);
  }
}

.board-match {
  min-width: 0;
  container-type: inline-size;
}

@container board (min-width: 900px) {
  .board-row {
    display: grid;
    grid-template-columns: 12.5rem minmax(0, 1fr);
  }

  .board-player {
    padding-block: .5rem;
  }
}
</style>
