<script setup>
import { onBeforeUnmount, ref, watch } from 'vue'
import { Hourglass, RefreshCw, Trophy, WifiOff } from '@lucide/vue'
import VariantSwitcher from '../VariantSwitcher.vue'
import ProfileMessage from '../profile/ProfileMessage.vue'
import SectionTitle from '../profile/SectionTitle.vue'
import MatchPickerModal from './compare/MatchPickerModal.vue'
import WinsBoard from './wins/WinsBoard.vue'
import WinsCards from './wins/WinsCards.vue'
import WinsSpotlight from './wins/WinsSpotlight.vue'
import { useSession } from '../../composables/useSession.js'
import { useVariant } from '../../composables/useVariant.js'
import { api } from '../../lib/api.js'
import { displayName } from '../../lib/dota.js'
import { roleByKey } from '../../lib/learn.js'
import { heroName, kdaText } from '../../lib/profile.js'

const props = defineProps({
  path: { type: Object, required: true },
  /** The role or hero being learned. */
  name: { type: String, required: true },
})

const DESIGNS = [
  { key: 'a', name: 'Cards', component: WinsCards },
  { key: 'b', name: 'Board', component: WinsBoard },
  { key: 'c', name: 'Spotlight', component: WinsSpotlight },
]
const { variant, index, cycle } = useVariant('learn-wins', DESIGNS, 'wins')

const wins = ref([])
const loading = ref(true)
const error = ref('')
let controller

async function load() {
  controller?.abort()
  const { signal } = controller = new AbortController()
  loading.value = true
  error.value = ''
  const { type, hero, role } = props.path
  try {
    wins.value = await api.learnProMatches(type === 'hero' ? { heroId: hero.id } : { position: roleByKey(role).position }, signal)
  } catch (err) {
    if (signal.aborted) return
    wins.value = []
    error.value = err.message
  }
  if (!signal.aborted) loading.value = false
}
watch(() => props.path, load, { immediate: true })
onBeforeUnmount(() => controller?.abort())

const { user } = useSession()
const picked = ref(null)

/** A player cannot be compared with themselves, nor a match whose hero or player slot is unknown. */
function actionFor({ player, match }) {
  if (String(player.accountId) === user.value.accountId || match.playerSlot == null || match.hero?.id == null) return { text: 'Open match' }
  return {
    text: 'Compare with mine',
    label: `Compare ${displayName(player)}’s ${heroName(match.hero)} win, ${kdaText(match)}, with my match`,
  }
}
</script>

<template>
  <section class="mt-6" aria-label="Pro wins">
    <SectionTitle :icon="Trophy" title="Learn from the pros" />
    <p class="mb-4 max-w-2xl text-sm leading-6 muted">Pick a win to compare it with your own match.</p>

    <div v-if="loading" class="grid gap-4 sm:grid-cols-2" role="status">
      <div v-for="slot in 4" :key="slot" class="v-panel h-44 animate-pulse motion-reduce:animate-none"></div>
      <span class="sr-only">Loading pro wins…</span>
    </div>
    <ProfileMessage v-else-if="error" :icon="WifiOff" title="Pro wins are unavailable" :text="error" compact role="alert">
      <button type="button" class="ghost-button" @click="load"><RefreshCw :size="16" aria-hidden="true" /><span class="text-sm font-bold">Try again</span></button>
    </ProfileMessage>
    <ProfileMessage v-else-if="!wins.length" :icon="Hourglass" title="No pro wins yet" :text="`We’re still collecting recent wins as ${name}. Check back later.`" compact />
    <component :is="variant.component" v-else :wins="wins" :action-for="actionFor" @select="picked = $event" />

    <div class="mt-6 flex flex-wrap justify-center gap-3">
      <slot />
      <VariantSwitcher v-if="wins.length" label="Pro wins" :name="variant.name" :position="index + 1" :total="DESIGNS.length" @cycle="cycle" />
    </div>
    <MatchPickerModal :win="picked" :account-id="user.accountId" :learning-id="path.learningId" @close="picked = null" />
  </section>
</template>
