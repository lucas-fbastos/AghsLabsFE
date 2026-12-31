<script setup>
import { computed, ref } from 'vue'
import { RefreshCw, SearchX, Telescope, WifiOff } from '@lucide/vue'
import VariantSwitcher from '../VariantSwitcher.vue'
import ProfileMessage from '../profile/ProfileMessage.vue'
import SectionTitle from '../profile/SectionTitle.vue'
import MatchPickerModal from './compare/MatchPickerModal.vue'
import ExploreLibrary from './explore/ExploreLibrary.vue'
import ExploreScout from './explore/ExploreScout.vue'
import ExploreShelves from './explore/ExploreShelves.vue'
import GroupToggle from './explore/GroupToggle.vue'
import MoreButton from './explore/MoreButton.vue'
import WinsFilters from './explore/WinsFilters.vue'
import WinsSearch from './explore/WinsSearch.vue'
import { useProWinSearch } from '../../composables/useProWinSearch.js'
import { useSession } from '../../composables/useSession.js'
import { useVariant } from '../../composables/useVariant.js'
import { groupWins, winAction } from '../../lib/learn.js'

/** Searches every pro win of a learn path, beyond the few that `ProWins` shows. */
const props = defineProps({
  path: { type: Object, required: true },
  /** The role or hero being learned. */
  name: { type: String, required: true },
})

const DESIGNS = [
  { key: 'a', name: 'Library', component: ExploreLibrary },
  { key: 'b', name: 'Scout', component: ExploreScout },
  { key: 'c', name: 'Shelves', component: ExploreShelves },
]
const { variant, index, cycle } = useVariant('learn-explore', DESIGNS, 'explore')

const { hero, player, wins, loading, error, added, ended, filtered, filter, more } = useProWinSearch(props.path)
// A hero path has only one hero, so there is nothing to choose or group by.
const byRole = props.path.type === 'role'

const groupBy = ref('none')
const groups = computed(() => groupBy.value === 'none' ? [] : groupWins(wins.value, groupBy.value))

const { user } = useSession()
const actionFor = win => winAction(win, user.value.accountId)
const picked = ref(null)
</script>

<template>
  <section class="mt-10" aria-label="Find more pro wins">
    <SectionTitle :icon="Telescope" title="Find more pro wins" />
    <p class="mb-4 max-w-2xl text-sm leading-6 muted">Search {{ name }} wins by {{ byRole ? 'hero or pro player' : 'pro player' }}, or load more of the latest.</p>

    <component :is="variant.component" :wins="wins" :groups="groups" :action-for="actionFor" @select="picked = $event">
      <template #search><WinsSearch :with-heroes="byRole" @select="filter" /></template>
      <template v-if="filtered" #filters><WinsFilters :hero="hero" :player="player" @change="filter" /></template>
      <template v-if="wins.length" #toggle><GroupToggle v-model="groupBy" :with-heroes="byRole" /></template>
      <template #more>
        <div v-if="loading && !wins.length" class="grid gap-3" role="status">
          <div v-for="slot in 3" :key="slot" class="v-panel h-20 animate-pulse motion-reduce:animate-none"></div>
          <span class="sr-only">Loading pro wins…</span>
        </div>
        <ProfileMessage v-else-if="error" :icon="WifiOff" :title="wins.length ? 'Couldn’t load more wins' : 'Pro wins are unavailable'" :text="error" compact role="alert">
          <button type="button" class="ghost-button" @click="more"><RefreshCw :size="16" aria-hidden="true" /><span class="text-sm font-bold">Try again</span></button>
        </ProfileMessage>
        <ProfileMessage v-else-if="ended && !wins.length" :icon="SearchX" title="No wins found" :text="filtered ? `No ${name} wins match this search.` : 'You’ve already seen every win we have. Pick a pro to look further back.'" compact role="status">
          <button v-if="filtered" type="button" class="ghost-button" @click="filter({ hero: null, player: null })"><span class="text-sm font-bold">Clear search</span></button>
        </ProfileMessage>
        <MoreButton v-else :loading="loading" :added="added" :ended="ended" :can-pick-pro="!player" @more="more" />
      </template>
    </component>

    <div class="mt-6 flex justify-center">
      <VariantSwitcher label="Search" :name="variant.name" :position="index + 1" :total="DESIGNS.length" @cycle="cycle" />
    </div>
    <MatchPickerModal :win="picked" :account-id="user.accountId" :learning-id="path.learningId" @close="picked = null" />
  </section>
</template>
