<script setup>
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { RefreshCw, Settings, UserRound } from '@lucide/vue'
import LearningCard from '../components/profile/LearningCard.vue'
import ProfileMessage from '../components/profile/ProfileMessage.vue'
import ProfileSkeleton from '../components/profile/ProfileSkeleton.vue'
import SavedMatches from '../components/profile/SavedMatches.vue'
import { useLearnPath } from '../composables/useLearnPath.js'
import { useProfileDesign } from '../composables/useProfileDesign.js'
import { useSession } from '../composables/useSession.js'
import { api } from '../lib/api.js'
import { toLearnPath } from '../lib/learn.js'
import { lifetimeOf } from '../lib/profile.js'

const route = useRoute()
const router = useRouter()
const { user, signOut } = useSession()
const { forget } = useLearnPath()
const { design } = useProfileDesign()
const overview = ref(null)
const learnings = ref([])
const failure = ref(null)
const isOwnProfile = computed(() => user.value?.accountId === route.params.id)
let controller

const lifetime = computed(() => lifetimeOf(overview.value))

/** The signed-in account does not exist, so nothing stored for it is worth keeping. */
function signInAgain() {
  forget()
  signOut()
  router.push('/learn')
}

/** The profile is complete without these, so a failure only leaves the card out. */
async function loadLearnings(id, request) {
  try {
    const result = await api.learnings(id, request.signal)
    if (controller === request) learnings.value = result.map(toLearnPath)
  } catch { /* See above. */ }
}

async function load(id) {
  controller?.abort()
  const request = new AbortController()
  controller = request
  overview.value = null
  learnings.value = []
  failure.value = null
  loadLearnings(id, request)
  try {
    const result = await api.playerOverview(id, request.signal)
    if (controller === request) overview.value = result
  } catch (error) {
    if (controller === request) failure.value = error.status === 404 ? 'missing' : 'error'
  }
}

watch(() => route.params.id, id => load(id), { immediate: true })
onBeforeUnmount(() => {
  controller?.abort()
  controller = null
})
</script>

<template>
  <main class="subtle-grid min-h-screen overflow-x-clip pt-23 pb-20 sm:pt-29">
    <div class="site-container max-w-7xl">
      <div v-if="isOwnProfile" class="-mt-3 mb-1 flex justify-end sm:-mt-6">
        <RouterLink to="/settings" class="grid size-11 place-items-center rounded-lg text-[#cbd2cb] hover:text-white focus-visible:outline-2 focus-visible:outline-[var(--accent-bright)]" aria-label="Settings" title="Settings">
          <Settings :size="21" aria-hidden="true" />
        </RouterLink>
      </div>
      <ProfileMessage v-if="failure === 'missing' && isOwnProfile" :icon="UserRound" title="We couldn’t find your account" text="Sign in again and pick your account from the search.">
        <button type="button" class="primary-button min-h-12" @click="signInAgain">Sign in again</button>
      </ProfileMessage>
      <ProfileMessage v-else-if="failure === 'missing'" :icon="UserRound" title="Player not found" text="Check the link, or pick another player.">
        <RouterLink to="/players" class="ghost-button min-h-12 text-sm font-bold">Go to players</RouterLink>
      </ProfileMessage>
      <ProfileMessage v-else-if="failure" role="alert" :icon="RefreshCw" title="Couldn’t load this profile" text="Something went wrong on our side.">
        <button type="button" class="primary-button min-h-12" @click="load(route.params.id)">Try again</button>
      </ProfileMessage>
      <component :is="design.component" v-else-if="overview" :overview="overview" :lifetime="lifetime">
        <template v-if="learnings.length" #learning>
          <LearningCard :paths="learnings" :own="isOwnProfile" />
        </template>
        <SavedMatches v-if="isOwnProfile" />
      </component>
      <ProfileSkeleton v-else :variant="design.key" />
    </div>
  </main>
</template>
