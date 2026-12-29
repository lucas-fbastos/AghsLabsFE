<script setup>
import QuizDeck from './QuizDeck.vue'

const waiting = depth => ({ y: depth * 14, scale: 1 - depth * 0.05 })
const gone = { x: '-115%', rotate: -10 }
</script>

<template>
  <QuizDeck class="pb-8" :waiting="waiting" :gone="gone" card-class="quiz-pile-card" />
</template>

<style>
.quiz-pile-card {
  border: 2px solid var(--accent-border);
  border-radius: .3rem 1.1rem;
  background: linear-gradient(160deg, #2a1c38, #17121f 60%);
}
</style>
