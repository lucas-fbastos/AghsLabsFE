import { computed, onBeforeUnmount, ref, shallowRef } from 'vue'
import { api } from '../lib/api.js'
import { roleByKey, winKey } from '../lib/learn.js'

/**
 * Pro wins of a learn path, a page at a time. Nothing loads until a hero or player is chosen, or `more` is
 * called; without either, `more` continues after the wins the page already shows.
 */
export function useProWinSearch(path) {
  const hero = shallowRef(null)
  const player = shallowRef(null)
  const wins = shallowRef([])
  const loading = ref(false)
  const error = ref('')
  /** How many wins the last page added, or null before any page. */
  const added = ref(null)
  const next = ref(null)
  let controller

  const filtered = computed(() => Boolean(hero.value || player.value))
  const ended = computed(() => added.value !== null && !next.value)

  const query = () => ({
    position: path.type === 'role' ? roleByKey(path.role).position : undefined,
    heroId: path.type === 'hero' ? path.hero.id : hero.value?.id,
    proPlayerId: player.value?.accountId,
  })

  function take(page) {
    const known = new Set(wins.value.map(winKey))
    const fresh = page.matches.filter(win => !known.has(winKey(win)))
    wins.value = [...wins.value, ...fresh]
    next.value = page.next
    added.value = fresh.length
  }

  async function more() {
    if (loading.value) return
    const { signal } = controller = new AbortController()
    loading.value = true
    error.value = ''
    try {
      const searching = filtered.value && added.value === null
      const page = await (searching
        ? api.searchProWins(query(), signal)
        : api.moreProWins({ ...query(), cursor: next.value }, signal))
      if (signal.aborted) return
      take(page)
      // Nothing stored for this player yet, so look on OpenDota right away.
      if (searching && !page.matches.length && page.next) {
        const older = await api.moreProWins({ ...query(), cursor: page.next }, signal)
        if (signal.aborted) return
        take(older)
      }
    } catch (err) {
      if (signal.aborted) return
      error.value = err.message
    }
    loading.value = false
  }

  function restart() {
    controller?.abort()
    wins.value = []
    next.value = null
    added.value = null
    error.value = ''
    loading.value = false
    if (filtered.value) more()
  }

  /** Changes only the filters that are passed; null removes one. */
  function filter(changes) {
    if ('hero' in changes) hero.value = changes.hero
    if ('player' in changes) player.value = changes.player
    restart()
  }

  onBeforeUnmount(() => controller?.abort())

  return { hero, player, wins, loading, error, added, ended, filtered, filter, more }
}
