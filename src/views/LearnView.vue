<script setup>
import { computed, nextTick, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useMediaQuery } from '@vueuse/core'
import { ArrowLeft, HelpCircle, RefreshCw, WifiOff } from '@lucide/vue'
import ModeSwitch from '../components/ModeSwitch.vue'
import PlayerSearchCombobox from '../components/PlayerSearchCombobox.vue'
import SectionHeader from '../components/SectionHeader.vue'
import HeroPicker from '../components/learn/HeroPicker.vue'
import HeroStage from '../components/learn/HeroStage.vue'
import PathSummary from '../components/learn/PathSummary.vue'
import PathTabs from '../components/learn/PathTabs.vue'
import QuizResult from '../components/learn/QuizResult.vue'
import RolePicker from '../components/learn/RolePicker.vue'
import RoleQuiz from '../components/learn/RoleQuiz.vue'
import ProfileMessage from '../components/profile/ProfileMessage.vue'
import { useLearnPath } from '../composables/useLearnPath.js'
import { useSession } from '../composables/useSession.js'
import { api } from '../lib/api.js'
import { focusHeading } from '../lib/focus.js'
import { describePath, recommendRole } from '../lib/learn.js'

const { user, isSignedIn, signIn } = useSession()
const { paths, status, error, load, add, remove } = useLearnPath()
const route = useRoute()
const router = useRouter()

// Names on the last two steps use this font, so fetch it before they show.
document.fonts?.load('1em "Metal Mania"').catch(() => {})

const main = ref(null)
const screen = ref('')
const byHero = ref(false)
const result = ref(null)

const busy = ref(false)
const saveError = ref('')

// The address holds the path being shown, so the profile can link to it.
const path = computed(() => paths.value.find(entry => String(entry.learningId) === route.query.learning) || paths.value[0])
const show = learningId => router.replace({ query: { ...route.query, learning: learningId } })

function go(next) {
  saveError.value = ''
  screen.value = next
}

function restart() {
  if (status.value !== 'ready') return
  byHero.value = false
  result.value = null
  go(path.value ? 'summary' : 'choose')
}
watch(status, restart, { immediate: true })

const step = computed(() => {
  if (!isSignedIn.value) return 'sign-in'
  return status.value === 'ready' ? screen.value : status.value
})

// On big screens the heroes stand behind the page instead of on the banner.
const bigScreen = useMediaQuery('(min-width: 1280px)')
const staged = computed(() => bigScreen.value && step.value === 'summary' && Boolean(path.value))

// Opening the page must not move focus, so its first loading step is not announced.
let announce = false
watch(step, async (now, before) => {
  if (now === 'loading') {
    announce = true
    return
  }
  if (before === 'loading' && !announce) return
  await nextTick()
  window.scrollTo({ top: 0, behavior: 'instant' })
  focusHeading(main.value)
})

const checking = ref(false)
const signInError = ref('')

/** Searching for a number finds an account even when none exists, so check those first. */
async function pickAccount(player) {
  if (checking.value) return
  signInError.value = ''
  if (player.avatarFull) {
    signIn(player)
    return
  }
  checking.value = true
  try {
    const overview = await api.playerOverview(player.accountId)
    signIn({ ...player, ...overview.player })
  } catch (error) {
    signInError.value = error.status === 404
      ? 'No Dota 2 account has that ID. Check the number, or search by name.'
      : error.message
  } finally {
    checking.value = false
  }
}

function finishQuiz(answers) {
  result.value = recommendRole(answers)
  go('result')
}

function pickAnotherRole() {
  byHero.value = false
  go('choose')
}

/** Runs a change on the server, one at a time, and shows why it failed. */
async function change(action) {
  if (busy.value) return
  busy.value = true
  saveError.value = ''
  try {
    await action()
  } catch (err) {
    saveError.value = err.message
  } finally {
    busy.value = false
  }
}

const learn = choice => change(async () => {
  const added = await add(choice)
  await show(added.learningId)
  go('summary')
})

const stop = () => change(async () => {
  await remove(path.value.learningId)
  await show(path.value?.learningId)
  if (!path.value) go('choose')
})
</script>

<template>
  <!-- Clipped, because quiz cards slide past the edge of the screen. -->
  <main ref="main" class="subtle-grid min-h-screen overflow-x-clip pt-26 pb-16 sm:pt-31.25 sm:pb-20" :class="staged && 'learn-stage'">
    <HeroStage v-if="staged" :key="path.learningId" :heroes="describePath(path).lineup" />
    <div class="learn-content site-container max-w-5xl">
      <template v-if="step === 'sign-in'">
        <SectionHeader kicker="Your learn path" title="Find your account" description="Search for your Dota 2 account to start learning and keep your choice." />
        <section class="v-panel max-w-2xl p-4 sm:p-7" aria-label="Sign in">
          <PlayerSearchCombobox label="Player name or account ID" placeholder="Search players" hint="Any public Dota account works." @select="pickAccount" />
          <p v-if="checking" class="mt-2 text-sm text-[#edf0e9]" role="status">Checking your account…</p>
          <p v-else-if="signInError" class="mt-2 text-sm leading-6 text-[#e9a293]" role="alert">{{ signInError }}</p>
          <p class="mt-2 text-sm leading-6 muted">We don’t verify that the account is yours yet. Steam sign-in is coming.</p>
        </section>
      </template>

      <div v-else-if="step === 'loading'" class="grid min-h-60 place-items-center" role="status">
        <span class="size-8 animate-spin rounded-full border-2 border-[var(--accent)]/20 border-t-[var(--accent)]" aria-hidden="true"></span>
        <span class="sr-only">Loading your learn paths…</span>
      </div>

      <ProfileMessage v-else-if="step === 'error'" :icon="WifiOff" title="Couldn’t load your learn paths" :text="error" role="alert">
        <button type="button" class="primary-button min-h-12" @click="load"><RefreshCw :size="17" aria-hidden="true" /><span class="font-bold">Try again</span></button>
      </ProfileMessage>

      <template v-else-if="step === 'choose'">
        <button v-if="path" type="button" class="mb-4 inline-flex min-h-11 items-center gap-2 text-[var(--accent-bright)]" @click="go('summary')">
          <ArrowLeft :size="17" aria-hidden="true" /><span class="text-sm font-bold">Back to my learn paths</span>
        </button>
        <SectionHeader kicker="Your learn path" title="What do you want to learn?" />
        <div class="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <ModeSwitch v-model="byHero" class="min-h-11 justify-center" label="Choose a specific hero instead of a role" off-label="Role" on-label="Specific hero" />
          <button type="button" class="ghost-button justify-center" @click="go('quiz')"><HelpCircle :size="18" aria-hidden="true" /><span class="font-bold">Not sure yet</span></button>
        </div>
        <HeroPicker v-if="byHero" :busy="busy" @confirm="learn({ type: 'hero', hero: $event })" />
        <RolePicker v-else :busy="busy" @confirm="learn({ type: 'role', role: $event })" />
      </template>

      <template v-else-if="step === 'quiz'">
        <h1 class="sr-only">Find your role</h1>
        <RoleQuiz @done="finishQuiz" @leave="go('choose')" />
      </template>

      <QuizResult v-else-if="step === 'result'" :result="result" :busy="busy" @accept="learn({ type: 'role', role: result.best.key })" @other="pickAnotherRole" @retake="go('quiz')" />

      <template v-else-if="path">
        <PathTabs :paths="paths" :selected="path.learningId" :lineups="bigScreen" @select="show" @add="go('choose')" />
        <PathSummary :path="path" :busy="busy" :stage="staged" @stop="stop" />
      </template>

      <p v-if="saveError" class="save-error" role="alert">{{ saveError }}</p>
    </div>
  </main>
</template>

<style scoped>
.learn-stage {
  position: relative;
}

/* In front of the stage, which comes first. */
.learn-stage .learn-content {
  position: relative;
}

/* More tabs wrap instead of covering the heroes. */
.learn-stage .path-tabs {
  max-width: 30rem;
}

/* Above the bar with the confirm button, which also stays in view. */
.save-error {
  position: fixed;
  z-index: 40;
  right: 1rem;
  bottom: max(5.5rem, env(safe-area-inset-bottom));
  left: 1rem;
  max-width: 28rem;
  margin-inline: auto;
  padding: .85rem 1rem;
  border: 1px solid #e9a293;
  border-radius: .3rem 1rem;
  background: #241318;
  color: #f3c4b9;
  font-size: .875rem;
  text-align: center;
  box-shadow: 0 10px 34px #000;
}
</style>
