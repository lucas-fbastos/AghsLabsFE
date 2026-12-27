import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'

/** Which design to show: the query parameter first, then the saved choice, then "a". */
export function useVariant(scope, variants, queryKey = 'variant') {
  const route = useRoute()
  const router = useRouter()
  const storageKey = `aghs-variant-${scope}`
  const isValid = key => variants.some(variant => variant.key === key)

  const saved = ref('a')
  try {
    const stored = localStorage.getItem(storageKey)
    if (isValid(stored)) saved.value = stored
  } catch { /* Storage can be blocked; the choice then lasts until the page reloads. */ }

  const key = computed(() => isValid(route.query[queryKey]) ? route.query[queryKey] : saved.value)
  const index = computed(() => variants.findIndex(variant => variant.key === key.value))
  const variant = computed(() => variants[index.value])

  function cycle() {
    const next = variants[(index.value + 1) % variants.length].key
    saved.value = next
    try { localStorage.setItem(storageKey, next) } catch { /* See above. */ }
    if (route.query[queryKey] !== undefined) {
      router.replace({ query: { ...route.query, [queryKey]: next }, hash: route.hash })
    }
  }

  return { variant, index, cycle }
}
