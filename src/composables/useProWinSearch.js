import { computed, onBeforeUnmount, ref, shallowRef } from 'vue'
import { api } from '../lib/api.js'
import { roleByKey, winKey } from '../lib/learn.js'

/**
 * Pro wins of a learn path, newest first and a page at a time. The first page loads right away, and again
 * when a hero or player is chosen.
 */
export function useProWinSearch(path) {
  const hero = shallowRef(null)
  const player = shallowRef(null)
  const wins = shallowRef([])
  const loading = ref(false)
  const error = ref('')
  /** How many wins the last page after the first added, or null before that. */
  const added = ref(null)
  /** Nothing is left to load. */
  const ended = ref(false)
  /** Where the next page starts, or null before the first one. */
  let next = null
  let controller

  const filtered = computed(() => Boolean(hero.value || player.value))

  const query = () => ({
    position: path.type === 'role' ? roleByKey(path.role).position : undefined,
    heroId: path.type === 'hero' ? path.hero.id : hero.value?.id,
    proPlayerId: player.value?.accountId,
  })

  /** Adds a page and returns how many of its wins are new. */
  function take(page) {
    const known = new Set(wins.value.map(winKey))
    const fresh = page.matches.filter(win => !known.has(winKey(win)))
    wins.value = [...wins.value, ...fresh]
    next = page.next
    ended.value = !next
    return fresh.length
  }

  /** Loads the next page, or the first one. */
  async function more() {
    if (loading.value || ended.value) return
    const { signal } = controller = new AbortController()
    loading.value = true
    error.value = ''
    try {
      const first = next === null
      const page = await (first ? api.searchProWins(query(), signal) : api.moreProWins({ ...query(), cursor: next }, signal))
      if (signal.aborted) return
      const count = take(page)
      if (!first) added.value = count
      // Nothing stored for this player yet, so look on OpenDota right away.
      else if (!count && next) {
        const older = await api.moreProWins({ ...query(), cursor: next }, signal)
        if (signal.aborted) return
        take(older)
      }
    } catch (err) {
      if (signal.aborted) return
      error.value = err.message
    }
    loading.value = false
  }

  /** Changes only the filters that are passed; null removes one. */
  function filter(changes) {
    if ('hero' in changes) hero.value = changes.hero
    if ('player' in changes) player.value = changes.player
    controller?.abort()
    wins.value = []
    next = null
    added.value = null
    ended.value = false
    error.value = ''
    loading.value = false
    more()
  }

  more()
  onBeforeUnmount(() => controller?.abort())

  return { hero, player, wins, loading, error, added, ended, filtered, filter, more }
}
