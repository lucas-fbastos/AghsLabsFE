<script setup>
defineProps({ role: { type: Object, required: true } })
</script>

<template>
  <div class="text-sm leading-6">
    <p class="text-[#d9ddd4]">{{ role.summary }}</p>
    <dl class="mt-3 grid gap-2 text-[.82rem] leading-5">
      <div><dt class="font-bold text-[#edf0e9]">Typical items</dt><dd class="muted">{{ role.items.join(', ') }}</dd></div>
      <div><dt class="font-bold text-[#edf0e9]">Heroes to start with</dt><dd class="muted">{{ role.heroes.map(hero => hero.localizedName).join(', ') }}</dd></div>
    </dl>
  </div>
</template>
