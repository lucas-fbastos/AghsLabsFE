<script setup>
defineProps({ match: { type: Object, required: true } })
</script>

<template>
  <p class="font-bold whitespace-nowrap text-white tabular-nums">
    {{ match.kills ?? '—' }}<span class="slash">/</span>{{ match.deaths ?? '—' }}<span class="slash">/</span>{{ match.assists ?? '—' }}
  </p>
</template>

<style scoped>
.slash {
  margin: 0 .1em;
  color: #7e8691;
  font-weight: 400;
}
</style>
