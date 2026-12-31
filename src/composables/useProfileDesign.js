import { computed, ref } from 'vue'
import ProfileCard from '../components/profile/variants/ProfileCard.vue'
import ProfileFeed from '../components/profile/variants/ProfileFeed.vue'
import ProfileMomentum from '../components/profile/variants/ProfileMomentum.vue'
import { readJson, writeJson } from '../lib/storage.js'

const STORAGE_KEY = 'aghs-labs:profile-design'

/** The first one is the default. */
export const PROFILE_DESIGNS = [
  { key: 'a', name: 'Match feed', description: 'Recent matches as large cards, with heroes and records beside them.', component: ProfileFeed },
  { key: 'b', name: 'Player card', description: 'A collectible card for the player, next to their matches and stats.', component: ProfileCard },
  { key: 'c', name: 'Momentum', description: 'A compact header and match list that put recent form first.', component: ProfileMomentum },
]

const key = ref(readJson(STORAGE_KEY))
const design = computed(() => PROFILE_DESIGNS.find(entry => entry.key === key.value) ?? PROFILE_DESIGNS[0])

function choose(next) {
  key.value = next
  writeJson(STORAGE_KEY, next)
}

/** The design of every profile page in this browser. Cosmetic, so it is never sent to the server. */
export const useProfileDesign = () => ({ design, choose })
