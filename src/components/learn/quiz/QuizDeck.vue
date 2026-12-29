<script setup>
import { motion } from 'motion-v'
import QuizCard from './QuizCard.vue'
import { QUESTIONS } from '../../../lib/learn.js'
import { DECK_TRANSITION } from '../../../lib/motion.js'

/**
 * The stack every quiz design shares. All cards stay mounted in one grid cell, so the deck
 * is as tall as its tallest card, and going back replays a card's exit in reverse.
 */
const props = defineProps({
  step: { type: Number, required: true },
  answers: { type: Object, required: true },
  /** Pose of a card `depth` places behind the front one. */
  waiting: { type: Function, required: true },
  /** Pose of a card that has left the deck. */
  gone: { type: Object, required: true },
  origin: { type: String, default: '50% 100%' },
  cardClass: { type: String, default: '' },
})
defineEmits(['answer', 'reveal', 'back'])

const FRONT = { x: '0%', y: 0, rotate: 0, scale: 1, opacity: 1 }

function pose(index) {
  const depth = index - props.step
  if (depth < 0) return { ...FRONT, opacity: 0, ...props.gone }
  return depth ? { ...FRONT, ...props.waiting(depth) } : FRONT
}
</script>

<template>
  <div class="grid">
    <motion.div
      v-for="(question, index) in QUESTIONS"
      :key="question.key"
      class="col-start-1 row-start-1 min-w-0"
      :class="index !== step && 'pointer-events-none'"
      :style="{ zIndex: QUESTIONS.length - index, transformOrigin: origin }"
      :initial="false"
      :animate="pose(index)"
      :transition="DECK_TRANSITION"
    >
      <QuizCard
        class="h-full transition-[filter] duration-300"
        :class="cardClass"
        :style="{ filter: `brightness(${1 - Math.max(0, index - step) * 0.15})` }"
        :data-front="index === step ? '' : undefined"
        :inert="index !== step"
        :question="question"
        :position="index + 1"
        :total="QUESTIONS.length"
        :answer="answers[question.key]"
        @answer="$emit('answer', question, $event)"
        @reveal="$emit('reveal')"
        @back="$emit('back')"
      />
    </motion.div>
  </div>
</template>
