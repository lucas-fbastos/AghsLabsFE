<script setup>
import { computed, ref } from 'vue'
import { Heart } from '@lucide/vue'
import { useLikedMatches } from '../../composables/useLikedMatches.js'
import { useSession } from '../../composables/useSession.js'

/** Saves any match for later. Only for signed-in players. Place it beside a link, never inside one. */
const props = defineProps({ matchId: { type: [Number, String], required: true } })
const { isSignedIn } = useSession()
const { status, isLiked, toggle } = useLikedMatches()

const liked = computed(() => isLiked(props.matchId))
const clicked = ref(false)
function onClick() {
  clicked.value = true
  toggle(props.matchId)
}
</script>

<template>
  <!-- If the saved matches could not be loaded, saving still works, and saving twice is harmless. -->
  <button
    v-if="isSignedIn && status !== 'loading'"
    type="button"
    class="like"
    :class="{ 'like-on': liked, 'like-pop': liked && clicked }"
    :aria-pressed="liked"
    :aria-label="`Save match ${matchId}`"
    :title="liked ? 'Remove from saved matches' : 'Save match'"
    @click="onClick"
  >
    <Heart :size="22" :fill="liked ? 'currentColor' : 'transparent'" aria-hidden="true" />
  </button>
</template>

<style scoped>
.like {
  display: grid;
  width: 2.75rem;
  height: 2.75rem;
  flex-shrink: 0;
  place-items: center;
  border-radius: 999px;
  color: #f4f1e7;
  filter: drop-shadow(0 0 3px #0c0a12) drop-shadow(0 1px 5px #0c0a12);
  transition: color .2s, background-color .2s;
}

.like-on {
  color: #ff3b4e;
}

.like:focus-visible {
  outline: 2px solid var(--accent-bright);
  outline-offset: -2px;
}

@media (hover: hover) {
  .like:hover {
    background: rgba(12, 10, 18, .55);
  }
}

@media (prefers-reduced-motion: no-preference) {
  .like-pop svg {
    animation: like-pop .35s cubic-bezier(.22, 1, .36, 1);
  }
}

@keyframes like-pop {
  40% { transform: scale(1.35); }
}
</style>
