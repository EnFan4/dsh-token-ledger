/**
 * Host half of the Token ledger bundle.
 *
 * It folds provider-reported usage from every Session known to the running
 * Harness and serves one owner-only JSON snapshot to the Client half over the
 * shared `/api` connection route. No model calls, no external services.
 */

import { buildSessionResult, summarizeRange } from './aggregate.js'

const SUMMARY_PATH = '/api/token-ledger/summary'
const READ_CONCURRENCY = 4

export const inject = ['sessionQuery']

export function apply(ctx) {
  const ledger = new TokenLedger(ctx)
  ctx.inject(['connection'], (scope) => {
    scope.effect(() => scope.connection.fetch.register({
      path: SUMMARY_PATH,
      methods: ['GET'],
      requestBody: 'buffered',
      fetch: request => ledger.handle(request),
    }), 'token-ledger: summary route')
  })
}

export class TokenLedger {
  constructor(ctx) {
    this.ctx = ctx
    this.cache = new Map()
  }

  async handle(request) {
    if (request.method !== 'GET') {
      return new Response('method not allowed', {
        status: 405,
        headers: { allow: 'GET', 'cache-control': 'no-store' },
      })
    }
    const url = new URL(request.url)
    const force = url.searchParams.get('refresh') === '1'
    const rawRange = url.searchParams.get('range') || 'all'
    const mode = ['day', '7d', '30d', 'all'].includes(rawRange) ? rawRange : 'all'
    const endDate = url.searchParams.get('end') || undefined
    const rawTz = url.searchParams.get('tz')
    const tzOffset = rawTz === null ? 0 : Number(rawTz)
    const timeZone = url.searchParams.get('tzName') || undefined
    try {
      const summary = await this.summary({ force, signal: request.signal, mode, endDate, tzOffset, timeZone })
      return new Response(JSON.stringify(summary), {
        status: 200,
        headers: {
          'content-type': 'application/json; charset=utf-8',
          'cache-control': 'no-store',
        },
      })
    } catch (error) {
      if (request.signal.aborted) return new Response(null, { status: 499 })
      return new Response(JSON.stringify({
        error: 'token-ledger/summary-failed',
        message: errorMessage(error),
      }), {
        status: 500,
        headers: {
          'content-type': 'application/json; charset=utf-8',
          'cache-control': 'no-store',
        },
      })
    }
  }

  async summary({ force = false, signal, mode = 'all', endDate, tzOffset = 0, timeZone } = {}) {
    const records = await this.ctx.sessionQuery.listSessions(signal)
    const liveStore = this.ctx.get('sessions')
    const persistence = this.ctx.get('sessionPersistence')
    const results = await mapLimit(records, READ_CONCURRENCY, async (record) => {
      if (signal?.aborted) throw abortError(signal)
      try {
        return { ok: true, session: await this.readOne(record, force, liveStore, persistence, signal) }
      } catch (error) {
        if (signal?.aborted) throw error
        return {
          ok: false,
          skipped: {
            id: record?.header?.id ?? null,
            workspace: typeof record?.header?.cwd === 'string'
              ? record.header.cwd.replace(/[\\/]+$/, '').split(/[\\/]/).filter(Boolean).pop() ?? null
              : null,
            error: errorCode(error),
          },
        }
      }
    })

    const sessions = []
    const skipped = []
    for (const result of results) {
      if (result.ok) sessions.push(result.session)
      else skipped.push(result.skipped)
    }

    const knownIds = new Set(records.map(record => record?.header?.id).filter(Boolean))
    for (const id of this.cache.keys()) {
      if (!knownIds.has(id)) this.cache.delete(id)
    }

    return summarizeRange(sessions, skipped, { mode, endDate, tzOffset, timeZone })
  }

  async readOne(record, force, liveStore, persistence, signal) {
    const id = record.header.id
    const live = typeof liveStore?.get === 'function' ? liveStore.get(id) : undefined

    if (live) {
      const key = `live:${live.seq}:${live.inheritedEventCount}`
      if (!force) {
        const cached = this.cache.get(id)
        if (cached?.liveKey === key) return cached.data
      }
      try {
        const events = live.snapshotEvents()
        const data = buildSessionResult(record, events, live.inheritedEventCount, {
          live: true,
          persisted: record.persisted === true,
        })
        this.cache.set(id, { liveKey: key, data })
        return data
      } catch {
        // Fall through to the persisted/query read path below.
      }
    }

    let revision = null
    if (!force && typeof persistence?.stat === 'function') {
      try {
        const snapshot = await persistence.stat(id, signal ? { signal } : undefined)
        revision = snapshot?.revision ?? null
      } catch {
        revision = null
      }
    }
    if (!force && revision !== null) {
      const cached = this.cache.get(id)
      if (cached?.revision === revision) return cached.data
    }

    if (signal?.aborted) throw abortError(signal)
    const snapshot = await this.ctx.sessionQuery.readSession(id)
    const data = buildSessionResult(record, snapshot.events, snapshot.inheritedEventCount ?? 0, {
      live: record.live === true,
      persisted: record.persisted === true,
    })
    if (revision !== null) this.cache.set(id, { revision, data })
    return data
  }
}

async function mapLimit(items, limit, worker) {
  const results = new Array(items.length)
  let nextIndex = 0
  const run = async () => {
    while (nextIndex < items.length) {
      const index = nextIndex
      nextIndex += 1
      results[index] = await worker(items[index], index)
    }
  }
  const workers = Array.from({ length: Math.min(limit, items.length) }, () => run())
  await Promise.all(workers)
  return results
}

function abortError(signal) {
  if (signal?.reason instanceof Error) return signal.reason
  const error = new Error('aborted')
  error.name = 'AbortError'
  return error
}

function errorCode(error) {
  if (error && typeof error === 'object') {
    if (typeof error.code === 'string') return error.code
    if (typeof error.name === 'string' && error.name) return error.name
  }
  return 'read-failed'
}

function errorMessage(error) {
  if (error instanceof Error) return error.message
  return String(error)
}
