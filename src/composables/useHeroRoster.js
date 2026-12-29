import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { api } from '../lib/api.js'

/** The hero list with its name and attribute filters, loaded when the component mounts. */
export function useHeroRoster() {
  const heroes = ref([])
  const loading = ref(true)
  const error = ref('')
  const query = ref('')
  const attribute = ref('any')
  let controller

  const filtered = computed(() => {
    const text = query.value.trim().toLowerCase()
    return heroes.value.filter(hero => hero.localizedName.toLowerCase().includes(text)
      && (attribute.value === 'any' || hero.primaryAttribute === attribute.value))
  })

  async function load() {
    controller?.abort()
    const current = controller = new AbortController()
    loading.value = true
    error.value = ''
    try {
      const response = await api.heroes(current.signal)
      heroes.value = response
        .map(hero => ({ ...hero, localizedName: hero.localizedName || hero.name || '' }))
        .sort((a, b) => a.localizedName.localeCompare(b.localizedName))
    } catch (err) {
      if (err.name !== 'AbortError') error.value = err.message
    } finally {
      if (!current.signal.aborted) loading.value = false
    }
  }

  onMounted(load)
  onBeforeUnmount(() => controller?.abort())

  return { filtered, loading, error, query, attribute, load }
}
