<script setup>
import QuizDeck from './QuizDeck.vue'

const waiting = depth => ({ y: depth * -6, rotate: depth * 2.2, scale: 1 - depth * 0.02 })
const gone = { x: '-90%', y: -160, rotate: -65, scale: 0.8 }
</script>

<template>
  <QuizDeck class="pt-6 pr-9 pb-2 pl-1 sm:px-0" :waiting="waiting" :gone="gone" origin="20% 100%" card-class="quiz-fan-card" />
</template>

<style>
.quiz-fan-card {
  border: 2px solid var(--accent-border);
  border-radius: 1.4rem;
  background: radial-gradient(circle at 85% 0, rgba(217, 70, 255, .3), transparent 55%), #17101f;
  box-shadow: 0 14px 36px rgba(0, 0, 0, .55);
}
</style>
