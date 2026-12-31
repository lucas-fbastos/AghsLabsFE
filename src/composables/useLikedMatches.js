import { computed, readonly, ref, shallowRef, watch } from 'vue'
import { api } from '../lib/api.js'
import { useSession } from './useSession.js'

const { user } = useSession()

/** IDs of the matches the signed-in player saved, newest first. */
const ids = shallowRef([])
/** `idle` when signed out, then `loading`, and `ready` or `error`. */
const status = ref('idle')
const error = ref('')
/** Why the last heart did not work. Shared, because removing a match also removes the heart that was clicked. */
const failure = ref('')

const saved = computed(() => new Set(ids.value))
const isLiked = matchId => saved.value.has(Number(matchId))
const isSignedInAs = accountId => user.value?.accountId === accountId

async function load() {
  const accountId = user.value?.accountId
  ids.value = []
  error.value = ''
  failure.value = ''
  status.value = accountId ? 'loading' : 'idle'
  if (!accountId) return
  try {
    const matches = await api.likedMatches(accountId)
    if (!isSignedInAs(accountId)) return
    ids.value = matches.map(match => match.matchId)
    status.value = 'ready'
  } catch (err) {
    if (!isSignedInAs(accountId)) return
    error.value = err.message
    status.value = 'error'
  }
}
watch(() => user.value?.accountId, load, { immediate: true, flush: 'sync' })

function insert(id, position) {
  if (!saved.value.has(id)) ids.value = ids.value.toSpliced(position, 0, id)
}
const drop = (id) => { ids.value = ids.value.filter(entry => entry !== id) }

const pending = new Set()

/** Saves or removes a match. Shows at once, and is undone if the server refuses. */
async function toggle(matchId) {
  const accountId = user.value?.accountId
  const id = Number(matchId)
  const key = `${accountId}:${id}`
  if (!accountId || pending.has(key)) return
  pending.add(key)
  failure.value = ''
  const position = ids.value.indexOf(id)
  const liking = position < 0
  if (liking) insert(id, 0)
  else drop(id)
  try {
    if (liking) await api.likeMatch(accountId, id)
    else await api.unlikeMatch(accountId, id)
  } catch {
    if (!isSignedInAs(accountId)) return
    if (liking) drop(id)
    else insert(id, position)
    failure.value = liking ? 'We couldn’t save this match. Please try again.' : 'We couldn’t remove this match. Please try again.'
  } finally {
    pending.delete(key)
  }
}

const dismissFailure = () => { failure.value = '' }

export const useLikedMatches = () => ({
  ids, status: readonly(status), error: readonly(error), failure: readonly(failure), load, isLiked, toggle, dismissFailure,
})
