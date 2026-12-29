<script setup>
import { Footprints, Link2, Shield, Sparkles, Swords, Undo2, Zap, Flag } from '@lucide/vue'

const props = defineProps({
  question: { type: Object, required: true },
  position: { type: Number, required: true },
  total: { type: Number, required: true },
  /** An option key, or a list of them when the question takes several. */
  answer: { type: [String, Array], required: true },
})
defineEmits(['answer', 'reveal', 'back'])

const ICONS = { durable: Shield, initiator: Flag, nuker: Zap, escapist: Footprints, control: Link2, physical: Swords }
const isPicked = key => props.question.multiple ? props.answer.includes(key) : props.answer === key
</script>

<template>
  <section class="flex flex-col p-4 sm:p-6" :aria-label="`Question ${position} of ${total}`">
    <div class="flex items-center justify-between">
      <button type="button" class="-ml-2 inline-flex min-h-11 items-center gap-2 rounded-lg px-2 text-[#d5dbd6] hover:text-white focus-visible:outline-2 focus-visible:outline-[var(--accent-bright)]" @click="$emit('back')">
        <Undo2 :size="18" aria-hidden="true" /><span class="text-sm font-semibold">{{ position === 1 ? 'Leave quiz' : 'Return' }}</span>
      </button>
      <span class="text-sm tabular-nums muted" aria-hidden="true">{{ position }} / {{ total }}</span>
    </div>

    <h2 class="display-font mt-1 text-[1.6rem] leading-tight text-white sm:text-3xl">{{ question.title }}</h2>
    <p v-if="question.hint" class="mt-1 text-sm muted">{{ question.hint }}</p>

    <div class="mt-4 grid flex-1 gap-2" :class="question.multiple ? 'grid-cols-2' : 'content-start'">
      <button
        v-for="option in question.options"
        :key="option.key"
        type="button"
        class="quiz-option"
        :class="question.multiple && 'quiz-option-tile'"
        :aria-pressed="isPicked(option.key)"
        @click="$emit('answer', option.key)"
      >
        <component :is="ICONS[option.key]" v-if="question.multiple" :size="24" class="text-[var(--accent-bright)]" aria-hidden="true" />
        <span class="block text-[.95rem] font-bold text-[#f4f1e7]">{{ option.label }}</span>
        <span v-if="option.detail" class="mt-0.5 block text-[.82rem] leading-[1.35] text-[#b3bdb8]">{{ option.detail }}</span>
      </button>
    </div>

    <button v-if="question.multiple" type="button" class="primary-button quiz-reveal mt-4 w-full" :disabled="!answer.length" @click="$emit('reveal')">
      <Sparkles :size="18" aria-hidden="true" /><span class="font-bold">Reveal my role</span>
    </button>
  </section>
</template>

<style scoped>
.quiz-option {
  min-height: 3rem;
  padding: .6rem .85rem;
  border: 2px solid rgba(255, 255, 255, .12);
  border-radius: .3rem .8rem;
  background: rgba(255, 255, 255, .045);
  text-align: left;
  transition: border-color .15s, background-color .15s;
}

.quiz-option-tile {
  display: grid;
  min-height: 5rem;
  place-content: center;
  justify-items: center;
  gap: .4rem;
  text-align: center;
}

.quiz-option[aria-pressed='true'] {
  border-color: var(--accent-bright);
  background: rgba(217, 70, 255, .24);
}

.quiz-option:focus-visible {
  outline: 2px solid var(--accent-bright);
  outline-offset: 2px;
}

@media (hover: hover) {
  .quiz-option:hover {
    border-color: var(--accent-border);
  }
}

.quiz-reveal:disabled {
  cursor: not-allowed;
}
</style>
