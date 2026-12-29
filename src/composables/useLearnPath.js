import { readonly, ref, watch } from 'vue'
import { roleByKey } from '../lib/learn.js'
import { readJson, writeJson } from '../lib/storage.js'
import { useSession } from './useSession.js'

const { user } = useSession()
const storageKey = () => `aghs-labs:learn-path:${user.value.accountId}`

function isValid(value) {
  if (value?.type === 'role') return Boolean(roleByKey(value.role))
  return value?.type === 'hero' && value.hero?.id != null && typeof value.hero.localizedName === 'string'
}

/** What the signed-in player chose to learn. Signing out keeps it for their next visit. */
const path = ref(null)
watch(() => user.value?.accountId, (accountId) => {
  const stored = accountId ? readJson(storageKey()) : null
  path.value = isValid(stored) ? stored : null
}, { immediate: true, flush: 'sync' })

function save(next) {
  if (!user.value || !isValid(next)) return
  path.value = next
  writeJson(storageKey(), next)
}

/** Forgets the choice for good, for an account that turned out not to exist. */
function forget() {
  if (!user.value) return
  path.value = null
  writeJson(storageKey(), null)
}

const chooseRole = (role, source = 'manual') => save({ type: 'role', role, source })
const chooseHero = ({ id, localizedName, image }) => save({ type: 'hero', hero: { id, localizedName, image } })

export const useLearnPath = () => ({ path: readonly(path), chooseRole, chooseHero, forget })
