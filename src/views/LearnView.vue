<script setup>
import { computed, nextTick, ref, watch } from 'vue'
import { ArrowLeft, HelpCircle } from '@lucide/vue'
import ModeSwitch from '../components/ModeSwitch.vue'
import PlayerSearchCombobox from '../components/PlayerSearchCombobox.vue'
import SectionHeader from '../components/SectionHeader.vue'
import HeroPicker from '../components/learn/HeroPicker.vue'
import PathSummary from '../components/learn/PathSummary.vue'
import QuizResult from '../components/learn/QuizResult.vue'
import RolePicker from '../components/learn/RolePicker.vue'
import RoleQuiz from '../components/learn/RoleQuiz.vue'
import { useLearnPath } from '../composables/useLearnPath.js'
import { useSession } from '../composables/useSession.js'
import { api } from '../lib/api.js'
import { focusHeading } from '../lib/focus.js'
import { recommendRole } from '../lib/learn.js'

const { user, isSignedIn, signIn } = useSession()
const { path, chooseRole, chooseHero } = useLearnPath()

// Names on the last two steps use this font, so fetch it before they show.
document.fonts?.load('1em "Metal Mania"').catch(() => {})

const main = ref(null)
const screen = ref('')
const byHero = ref(false)
const result = ref(null)

function restart() {
  screen.value = path.value ? 'summary' : 'choose'
  byHero.value = path.value?.type === 'hero'
  result.value = null
}
watch(() => user.value?.accountId, restart, { immediate: true })

const step = computed(() => isSignedIn.value ? screen.value : 'sign-in')
watch(step, async () => {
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
  screen.value = 'result'
}

function pickAnotherRole() {
  byHero.value = false
  screen.value = 'choose'
}

function confirmRole(role, source) {
  chooseRole(role, source)
  screen.value = 'summary'
}

function confirmHero(hero) {
  chooseHero(hero)
  screen.value = 'summary'
}
</script>

<template>
  <!-- Clipped, because quiz cards slide past the edge of the screen. -->
  <main ref="main" class="subtle-grid min-h-screen overflow-x-clip pt-26 pb-16 sm:pt-31.25 sm:pb-20">
    <div class="site-container max-w-5xl">
      <template v-if="step === 'sign-in'">
        <SectionHeader kicker="Your learn path" title="Find your account" description="Search for your Dota 2 account to start learning and keep your choice." />
        <section class="v-panel max-w-2xl p-4 sm:p-7" aria-label="Sign in">
          <PlayerSearchCombobox label="Player name or account ID" placeholder="Search players" hint="Any public Dota account works." @select="pickAccount" />
          <p v-if="checking" class="mt-2 text-sm text-[#edf0e9]" role="status">Checking your account…</p>
          <p v-else-if="signInError" class="mt-2 text-sm leading-6 text-[#e9a293]" role="alert">{{ signInError }}</p>
          <p class="mt-2 text-sm leading-6 muted">We don’t verify that the account is yours yet. Steam sign-in is coming.</p>
        </section>
      </template>

      <template v-else-if="step === 'choose'">
        <button v-if="path" type="button" class="mb-4 inline-flex min-h-11 items-center gap-2 text-[var(--accent-bright)]" @click="screen = 'summary'">
          <ArrowLeft :size="17" aria-hidden="true" /><span class="text-sm font-bold">Keep my current choice</span>
        </button>
        <SectionHeader kicker="Your learn path" title="What do you want to learn?" />
        <div class="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <ModeSwitch v-model="byHero" class="min-h-11 justify-center" label="Choose a specific hero instead of a role" off-label="Role" on-label="Specific hero" />
          <button type="button" class="ghost-button justify-center" @click="screen = 'quiz'"><HelpCircle :size="18" aria-hidden="true" /><span class="font-bold">Not sure yet</span></button>
        </div>
        <HeroPicker v-if="byHero" :initial="path?.type === 'hero' ? path.hero : null" @confirm="confirmHero" />
        <RolePicker v-else :initial="path?.type === 'role' ? path.role : ''" @confirm="confirmRole" />
      </template>

      <template v-else-if="step === 'quiz'">
        <h1 class="sr-only">Find your role</h1>
        <RoleQuiz @done="finishQuiz" @leave="screen = 'choose'" />
      </template>

      <QuizResult v-else-if="step === 'result'" :result="result" @accept="confirmRole(result.best.key, 'quiz')" @other="pickAnotherRole" @retake="screen = 'quiz'" />

      <PathSummary v-else :path="path" @change="screen = 'choose'" />
    </div>
  </main>
</template>
