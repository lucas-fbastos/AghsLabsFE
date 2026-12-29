<script setup>
import { nextTick, onBeforeUnmount, reactive, ref } from 'vue'
import VariantSwitcher from '../VariantSwitcher.vue'
import QuizPile from './quiz/QuizPile.vue'
import QuizFan from './quiz/QuizFan.vue'
import QuizTower from './quiz/QuizTower.vue'
import { useVariant } from '../../composables/useVariant.js'
import { focusHeading } from '../../lib/focus.js'
import { QUESTIONS } from '../../lib/learn.js'
import { DECK_SECONDS } from '../../lib/motion.js'

const emit = defineEmits(['done', 'leave'])

const DESIGNS = [
  { key: 'a', name: 'Pile', component: QuizPile },
  { key: 'b', name: 'Fan', component: QuizFan },
  { key: 'c', name: 'Tower', component: QuizTower },
]
/** Long enough to see which answer was picked before its card leaves. */
const HIGHLIGHT_MS = 220

const { variant, index, cycle } = useVariant('learn-quiz', DESIGNS, 'quiz')
const answers = reactive({ playstyle: '', activity: '', archetypes: [] })
/** The front card. Past the last question, every card has left the deck. */
const step = ref(0)
/** Ignores input while a card moves, so a double tap cannot answer the next question. */
const locked = ref(false)
const deck = ref(null)
let timer

function later(callback, ms) {
  timer = setTimeout(callback, ms)
}

function goTo(next) {
  step.value = next
  later(() => {
    locked.value = false
    if (next === QUESTIONS.length) emit('done', { ...answers })
  }, DECK_SECONDS * 1000)
  nextTick(() => {
    focusHeading(deck.value?.querySelector('[data-front]'))
    if (deck.value?.getBoundingClientRect().top < 0) deck.value.scrollIntoView({ block: 'start' })
  })
}

function answer(question, key) {
  if (locked.value) return
  if (question.multiple) {
    const picked = answers[question.key]
    answers[question.key] = picked.includes(key) ? picked.filter(entry => entry !== key) : [...picked, key]
    return
  }
  answers[question.key] = key
  locked.value = true
  later(() => goTo(step.value + 1), HIGHLIGHT_MS)
}

function reveal() {
  if (locked.value || !answers.archetypes.length) return
  locked.value = true
  goTo(QUESTIONS.length)
}

function back() {
  if (locked.value) return
  if (step.value === 0) {
    emit('leave')
    return
  }
  locked.value = true
  goTo(step.value - 1)
}

onBeforeUnmount(() => clearTimeout(timer))
</script>

<template>
  <div>
    <div ref="deck" class="mx-auto max-w-xl scroll-mt-4">
      <component :is="variant.component" :step="step" :answers="answers" @answer="answer" @reveal="reveal" @back="back" />
    </div>
    <div class="mt-6 flex justify-center">
      <VariantSwitcher label="Quiz" :name="variant.name" :position="index + 1" :total="DESIGNS.length" @cycle="cycle" />
    </div>
  </div>
</template>
