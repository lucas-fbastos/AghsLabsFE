import { onBeforeUnmount, reactive } from 'vue'
import { api } from '../lib/api.js'

const POLL_INTERVAL = 10_000
const MAX_WAIT = 10 * 60_000
const MAX_FAILED_CHECKS = 3

/**
 * Asks for full parses of matches and follows each job until it ends.
 * `jobs` maps a match ID to `{ active, requested, message }`; completed jobs are removed after `onCompleted`.
 */
export function useMatchParse(onCompleted) {
  const jobs = reactive(new Map())
  const timers = new Set()
  let controller = new AbortController()

  function stop(job, message) {
    job.active = false
    job.message = message
  }

  async function start(matchId) {
    if (jobs.get(matchId)?.active) return
    const { signal } = controller
    // A job that was already accepted is only checked again, not requested twice.
    const requested = Boolean(jobs.get(matchId)?.requested)
    jobs.set(matchId, { active: true, requested, message: '' })
    const job = jobs.get(matchId)

    if (!requested) {
      try {
        await api.requestMatchParse(matchId, signal)
      } catch (error) {
        if (!signal.aborted) stop(job, error.message)
        return
      }
      if (signal.aborted) return
      job.requested = true
      schedule(matchId, job, { signal, deadline: Date.now() + MAX_WAIT, failures: 0 })
      return
    }
    check(matchId, job, { signal, deadline: Date.now() + MAX_WAIT, failures: 0 })
  }

  function schedule(matchId, job, run) {
    if (Date.now() >= run.deadline) {
      stop(job, 'Still in the queue. Check again in a while.')
      return
    }
    const timer = setTimeout(() => {
      timers.delete(timer)
      check(matchId, job, run)
    }, POLL_INTERVAL)
    timers.add(timer)
  }

  async function check(matchId, job, run) {
    let status
    try {
      ({ status } = await api.matchParseStatus(matchId, run.signal))
      run.failures = 0
    } catch (error) {
      if (run.signal.aborted) return
      if (error.status === 404) {
        job.requested = false
        stop(job, error.message)
        return
      }
      run.failures += 1
      if (run.failures >= MAX_FAILED_CHECKS) {
        stop(job, error.message)
        return
      }
    }
    if (run.signal.aborted) return

    if (status === 'COMPLETED') {
      await onCompleted(matchId)
      if (!run.signal.aborted) jobs.delete(matchId)
    } else if (status === 'FAILED') {
      job.requested = false
      stop(job, 'OpenDota couldn’t parse this match. Its replay may no longer be available.')
    } else {
      schedule(matchId, job, run)
    }
  }

  function reset() {
    controller.abort()
    controller = new AbortController()
    timers.forEach(clearTimeout)
    timers.clear()
    jobs.clear()
  }

  onBeforeUnmount(reset)

  return { jobs, start, reset }
}
