<script setup>
import QuizDeck from './QuizDeck.vue'

const waiting = depth => ({ y: depth * -18, scale: 1 - depth * 0.07 })
const gone = { x: '115%', rotate: 5 }
</script>

<template>
  <QuizDeck class="pt-10" :waiting="waiting" :gone="gone" origin="50% 0%" card-class="quiz-tower-card" />
</template>

<style>
.quiz-tower-card {
  border-top: 4px solid var(--accent);
  border-radius: .3rem;
  background: #211b2b;
  box-shadow: 0 -8px 24px rgba(0, 0, 0, .5);
}
</style>
