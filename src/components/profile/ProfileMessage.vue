<script setup>
defineProps({
  icon: { type: [Object, Function], required: true },
  title: { type: String, required: true },
  text: { type: String, required: true },
  /** For a message inside a section, instead of one that replaces the page. */
  compact: { type: Boolean, default: false },
})
</script>

<template>
  <div class="v-panel text-center" :class="compact ? 'px-4 py-6' : 'px-5 py-10'">
    <component :is="icon" :size="compact ? 30 : 34" class="gold mx-auto mb-3.5" aria-hidden="true" />
    <component :is="compact ? 'h3' : 'h1'" class="display-font text-2xl text-[#f4f1e7]">{{ title }}</component>
    <p class="mt-1.5 text-[.9rem] text-[#aab4b1]">{{ text }}</p>
    <div v-if="$slots.default" class="mt-5"><slot /></div>
  </div>
</template>
