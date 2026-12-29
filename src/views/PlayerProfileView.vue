<script setup>
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { RefreshCw, UserRound } from '@lucide/vue'
import VariantSwitcher from '../components/VariantSwitcher.vue'
import LearningCard from '../components/profile/LearningCard.vue'
import ProfileMessage from '../components/profile/ProfileMessage.vue'
import ProfileSkeleton from '../components/profile/ProfileSkeleton.vue'
import ProfileCard from '../components/profile/variants/ProfileCard.vue'
import ProfileFeed from '../components/profile/variants/ProfileFeed.vue'
import ProfileMomentum from '../components/profile/variants/ProfileMomentum.vue'
import { useLearnPath } from '../composables/useLearnPath.js'
import { useSession } from '../composables/useSession.js'
import { useVariant } from '../composables/useVariant.js'
import { api } from '../lib/api.js'
import { toLearnPath } from '../lib/learn.js'

const VARIANTS = [
  { key: 'a', name: 'Match feed', component: ProfileFeed },
  { key: 'b', name: 'Player card', component: ProfileCard },
  { key: 'c', name: 'Momentum', component: ProfileMomentum },
]
const route = useRoute()
const router = useRouter()
const { user, signOut } = useSession()
const { forget } = useLearnPath()
const { variant, index, cycle } = useVariant('profile', VARIANTS)
const overview = ref(null)
const learnings = ref([])
const failure = ref(null)
const isOwnProfile = computed(() => user.value?.accountId === route.params.id)
let controller

// Without any wins or losses there is no rate, and no lifetime record worth showing.
const lifetime = computed(() => overview.value?.lifetime?.winRate == null ? null : overview.value.lifetime)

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
  <main class="subtle-grid min-h-screen overflow-x-clip pt-23 pb-28 sm:pt-29">
    <div class="site-container max-w-7xl">
      <ProfileMessage v-if="failure === 'missing' && isOwnProfile" :icon="UserRound" title="We couldn’t find your account" text="Sign in again and pick your account from the search.">
        <button type="button" class="primary-button min-h-12" @click="signInAgain">Sign in again</button>
      </ProfileMessage>
      <ProfileMessage v-else-if="failure === 'missing'" :icon="UserRound" title="Player not found" text="Check the link, or pick another player.">
        <RouterLink to="/players" class="ghost-button min-h-12 text-sm font-bold">Go to players</RouterLink>
      </ProfileMessage>
      <ProfileMessage v-else-if="failure" role="alert" :icon="RefreshCw" title="Couldn’t load this profile" text="Something went wrong on our side.">
        <button type="button" class="primary-button min-h-12" @click="load(route.params.id)">Try again</button>
      </ProfileMessage>
      <component :is="variant.component" v-else-if="overview" :overview="overview" :lifetime="lifetime">
        <LearningCard v-if="learnings.length" :paths="learnings" :own="isOwnProfile" />
      </component>
      <ProfileSkeleton v-else :variant="variant.key" />
    </div>

    <VariantSwitcher v-if="!failure" :name="variant.name" :position="index + 1" :total="VARIANTS.length" @cycle="cycle" />
  </main>
</template>
