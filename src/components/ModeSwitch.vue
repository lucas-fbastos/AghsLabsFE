<script setup>
defineProps({
  label: { type: String, required: true },
  offLabel: { type: String, required: true },
  onLabel: { type: String, required: true },
})

const enabled = defineModel({ type: Boolean, default: false })
</script>

<template>
  <div class="inline-flex items-center gap-3 text-sm font-semibold">
    <span class="cursor-pointer transition-colors" :class="enabled ? 'muted' : 'text-[#eff2ec]'" aria-hidden="true" @click="enabled = false">{{ offLabel }}</span>
    <button
      type="button"
      role="switch"
      :aria-checked="enabled"
      :aria-label="label"
      class="relative after:absolute after:-inset-x-1 after:-inset-y-2 h-7.5 w-12.5 shrink-0 cursor-pointer rounded-full transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-bright)] motion-reduce:transition-none"
      :class="enabled ? 'bg-[var(--accent)]' : 'bg-white/20'"
      @click="enabled = !enabled"
    >
      <span
        class="absolute left-0.5 top-0.5 size-6.5 rounded-full bg-white shadow-md transition-transform duration-200 motion-reduce:transition-none"
        :class="enabled ? 'translate-x-5' : 'translate-x-0'"
        aria-hidden="true"
      ></span>
    </button>
    <span class="cursor-pointer transition-colors" :class="enabled ? 'text-[#eff2ec]' : 'muted'" aria-hidden="true" @click="enabled = true">{{ onLabel }}</span>
  </div>
</template>
