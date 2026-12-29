import { computed, readonly, ref } from 'vue'
import { api } from '../lib/api.js'
import { readJson, writeJson } from '../lib/storage.js'

/**
 * A stand-in for Steam sign-in: the player picks an account and we trust them.
 * Nothing is verified, so never use this to protect data.
 */
const STORAGE_KEY = 'aghs-labs:session'

function toUser(player) {
  const accountId = String(player?.accountId ?? '')
  if (!/^\d+$/.test(accountId)) return null
  const text = value => typeof value === 'string' ? value : ''
  return { accountId, personaName: text(player.personaName), avatarFull: text(player.avatarFull) }
}

const user = ref(toUser(readJson(STORAGE_KEY)))
const isSignedIn = computed(() => user.value !== null)

function signIn(player) {
  const next = toUser(player)
  if (!next) return
  user.value = next
  writeJson(STORAGE_KEY, next)
}

function signOut() {
  user.value = null
  writeJson(STORAGE_KEY, null)
}

/** Fills in the name and picture for a login that was saved without them. */
async function completeProfile() {
  const saved = user.value
  if (!saved || saved.avatarFull) return
  try {
    const { player } = await api.playerOverview(saved.accountId)
    // They may have signed out, or in as someone else, while this loaded.
    if (user.value === saved) signIn({ ...saved, personaName: player.personaName || saved.personaName, avatarFull: player.avatarFull })
  } catch { /* The header then keeps showing what was saved. */ }
}

export const useSession = () => ({ user: readonly(user), isSignedIn, signIn, signOut, completeProfile })
