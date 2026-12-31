const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api'

function withQuery(path, parameters) {
  const query = new URLSearchParams()
  Object.entries(parameters).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') query.set(key, String(value))
  })
  const suffix = query.toString()
  return suffix ? `${path}?${suffix}` : path
}

const httpError = (message, status) => Object.assign(new Error(message), { status })

async function request(path, { method = 'GET', body, signal, messages = {} } = {}) {
  let response
  try {
    response = await fetch(`${API_BASE}${path}`, {
      method,
      signal,
      headers: { Accept: 'application/json', ...(body && { 'Content-Type': 'application/json' }) },
      body: body && JSON.stringify(body),
    })
  } catch (error) {
    if (error.name === 'AbortError') throw error
    throw new Error('We could not reach Aghs Labs right now. Please try again in a moment.')
  }

  if (!response.ok) {
    const message = messages[response.status] || 'Something went wrong on our side. Please try again in a moment.'
    throw httpError(message, response.status)
  }

  return response
}

async function get(path, signal, notFoundMessage = 'No data was found for that ID.') {
  const response = await request(path, { signal, messages: { 404: notFoundMessage } })
  return response.json()
}

export const api = {
  match: (id, signal) => get(`/matches/details/${id}`, signal),
  /** Lineups and scores of 1 to 5 matches. Leaves out those without details, such as live ones. */
  matchOverviews: (ids, signal) => get(withQuery('/matches/overviews', { ids: ids.join(',') }), signal),
  /** Accepted without a body; follow the job with `matchParseStatus`. */
  requestMatchParse: (id, signal) => request(`/matches/${id}/request`, {
    method: 'POST',
    signal,
    messages: { 400: 'This match can’t be fully parsed.' },
  }),
  matchParseStatus: (id, signal) => get(`/matches/${id}/request`, signal, 'This request was lost. Please ask for the match again.'),
  liveMatches: (limit = 10, signal) => get(`/matches/live?limit=${limit}`, signal),
  featuredProPlayers: (signal) => get('/players/featured', signal, 'No featured pro players are available.'),
  heroes: (signal) => get('/heroes', signal, 'No heroes are available yet. Please try again later.'),
  /** What pros buy: `{ startGame, earlyGame, midGame, lateGame }`, each `[{ count, item }]`, most common first. */
  heroPopularItems: (heroId, signal) => get(`/heroes/${heroId}/popular-items`, signal, 'No items were found for this hero.'),
  learnings: (accountId, signal) => get(`/player/${accountId}/learnings`, signal),
  /** `learning` is `{ type: 'HERO', heroId }` or `{ type: 'ROLE', role }`. Adding it twice is fine. */
  addLearning: async (accountId, learning) => (await request(`/player/${accountId}/learnings`, {
    method: 'POST',
    body: learning,
    messages: { 400: 'This can’t be learned yet. Please pick something else.' },
  })).json(),
  removeLearning: (accountId, learningId) => request(`/player/${accountId}/learnings/${learningId}`, { method: 'DELETE' }),
  /** `[{ matchId, createdAt }]`, newest first. */
  likedMatches: (accountId, signal) => get(`/player/${accountId}/liked-matches`, signal),
  /** Saving a match twice is fine. */
  likeMatch: (accountId, matchId) => request(`/player/${accountId}/liked-matches`, { method: 'POST', body: { matchId } }),
  unlikeMatch: (accountId, matchId) => request(`/player/${accountId}/liked-matches/${matchId}`, { method: 'DELETE' }),
  /**
   * Stored pro wins as `{ matches, next }`. Pass `position`, `heroId` or both, and optionally `proPlayerId`.
   */
  searchProWins: (filters, signal) => get(withQuery('/learn/pro-matches/search', filters), signal),
  /** The page after `cursor`, the `next` of the page before. Without one, it follows the first page. */
  moreProWins: async (filters, signal) => (await request(withQuery('/learn/pro-matches/more', filters), {
    signal,
    messages: { 429: 'We’ve reached our match data limit. Please try again later.' },
  })).json(),
  /** The player's own matches with a hero: `{ patch, olderPatch, matches }`. */
  learnPlayerMatches: (accountId, heroId, signal) => get(withQuery(`/learn/players/${accountId}/matches`, { heroId }), signal),
  player: (id, signal) => get(`/player/${id}`, signal, 'We could not find this profile 😢'),
  playerSearch: (query, kind = 'any', signal) => get(
    withQuery('/players/search', { q: query, kind }),
    signal,
    'No players matched that search.',
  ),
  playerOverview: (id, signal) => get(`/player/${encodeURIComponent(id)}/overview`, signal, 'We could not find this profile 😢'),
  playerComparison: (leftId, rightId, options = {}, signal) => get(
    withQuery(`/compare/players/${leftId}/${rightId}`, {
      candidateLimit: options.candidateLimit ?? 30,
      pairLimit: options.pairLimit ?? 10,
    }),
    signal,
    'We could not find one of these profiles 😢',
  ),
  /** Only the two players, `{ left, right }`, without their matches. */
  comparisonProfiles: (leftId, rightId, signal) => get(
    `/compare/players/${leftId}/${rightId}/profiles`,
    signal,
    'We could not find one of these profiles 😢',
  ),
  matchComparison: (pair, signal) => get(withQuery('/compare/matches', {
    leftPlayerId: pair.leftPlayerId,
    leftMatchId: pair.leftMatchId,
    leftSlot: pair.leftSlot,
    rightPlayerId: pair.rightPlayerId,
    rightMatchId: pair.rightMatchId,
    rightSlot: pair.rightSlot,
  }), signal, 'Detailed comparison data is not available for this match pair.'),
}
