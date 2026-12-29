import { readonly, ref, shallowRef, watch } from 'vue'
import { api } from '../lib/api.js'
import { roleByKey, toLearnPath, toLearningRequest } from '../lib/learn.js'
import { readJson, writeJson } from '../lib/storage.js'
import { useSession } from './useSession.js'

const { user } = useSession()

/** What the signed-in player is learning, newest first. */
const paths = shallowRef([])
/** `idle` when signed out, then `loading`, and `ready` or `error`. */
const status = ref('idle')
const error = ref('')

const isSignedInAs = accountId => user.value?.accountId === accountId

// Choices used to be kept in the browser, one per player.
const oldKey = accountId => `aghs-labs:learn-path:${accountId}`
function oldChoice(accountId) {
  const stored = readJson(oldKey(accountId))
  if (stored?.type === 'role' && roleByKey(stored.role)) return stored
  return stored?.type === 'hero' && stored.hero?.id != null ? stored : null
}

/** Moves a choice kept in the browser to the account. It stays in the browser until that worked. */
async function moveOldChoice(accountId) {
  const choice = oldChoice(accountId)
  if (!choice) return
  try {
    await api.addLearning(accountId, toLearningRequest(choice))
  } catch (err) {
    // A choice the server will never accept is not worth keeping.
    if (err.status !== 400) throw err
  }
  writeJson(oldKey(accountId), null)
}

async function load() {
  const accountId = user.value?.accountId
  paths.value = []
  error.value = ''
  status.value = accountId ? 'loading' : 'idle'
  if (!accountId) return
  try {
    await moveOldChoice(accountId)
    const learnings = await api.learnings(accountId)
    if (!isSignedInAs(accountId)) return
    paths.value = learnings.map(toLearnPath)
    status.value = 'ready'
  } catch (err) {
    if (!isSignedInAs(accountId)) return
    error.value = err.message
    status.value = 'error'
  }
}
watch(() => user.value?.accountId, load, { immediate: true, flush: 'sync' })

/** Adds a role or hero, `{ type: 'role', role }` or `{ type: 'hero', hero }`, and returns its path. */
async function add(choice) {
  const { accountId } = user.value
  const path = toLearnPath(await api.addLearning(accountId, toLearningRequest(choice)))
  if (isSignedInAs(accountId) && !paths.value.some(entry => entry.learningId === path.learningId)) {
    paths.value = [path, ...paths.value]
  }
  return path
}

async function remove(learningId) {
  const { accountId } = user.value
  await api.removeLearning(accountId, learningId)
  if (isSignedInAs(accountId)) paths.value = paths.value.filter(entry => entry.learningId !== learningId)
}

/** Forgets everything, for an account that turned out not to exist. */
function forget() {
  if (!user.value) return
  const { accountId } = user.value
  writeJson(oldKey(accountId), null)
  // Nobody will look at these again, so a failure does not matter.
  paths.value.forEach(({ learningId }) => api.removeLearning(accountId, learningId).catch(() => {}))
  paths.value = []
}

export const useLearnPath = () => ({ paths, status: readonly(status), error: readonly(error), load, add, remove, forget })
