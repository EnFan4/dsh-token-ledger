/**
 * Host half of the Token ledger bundle.
 *
 * It folds provider-reported usage from every Session known to the running
 * Harness and serves one owner-only JSON snapshot to the Client half over the
 * shared `/api` connection route. No model calls, no external services.
 */

import { buildSessionResult, summarizeRange } from './aggregate.js'

const SUMMARY_PATH = '/api/token-ledger/summary'
const ROLLBACK_PATH = '/api/token-ledger/rollback'
const PACKAGE_NAME = '@enfan/dsh-token-ledger'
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
    scope.effect(() => scope.connection.fetch.register({
      path: ROLLBACK_PATH,
      methods: ['POST'],
      requestBody: 'buffered',
      fetch: request => ledger.rollback(request),
    }), 'token-ledger: rollback route')
  })
}

function stableVersionParts(value) {
  if (typeof value !== 'string') return null
  const match = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.exec(value)
  return match ? match.slice(1).map(Number) : null
}

function compareStableVersions(left, right) {
  for (let index = 0; index < 3; index += 1) {
    if (left[index] !== right[index]) return left[index] - right[index]
  }
  return 0
}

function rollbackResponse(status, payload) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  })
}

function failureText(error, fallback = 'rollback-failed') {
  if (error && typeof error.message === 'string' && error.message) return error.message
  if (typeof error === 'string' && error) return error
  return fallback
}

function changeFailed(result) {
  return !result || result.application === 'failed' || result.application === 'cancelled'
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

  /**
   * Roll back this bundle to an older published version.
   *
   * DSH's updateBundle only accepts versions newer than the installed one, so a
   * rollback is a removal followed by an exact-version installation. The remove
   * and install happen inside this route's own request; the running bundle is
   * unloaded during the swap, but this handler continues in the Host process.
   * If the target cannot be installed, the version that was removed is restored.
   */
  async rollback(request) {
    if (request.method !== 'POST') {
      return new Response('method not allowed', {
        status: 405,
        headers: { allow: 'POST', 'cache-control': 'no-store' },
      })
    }
    let body
    try {
      body = await request.json()
    } catch {
      return rollbackResponse(400, { ok: false, error: { code: 'invalid-json', message: 'Request body must be JSON.' } })
    }
    const current = stableVersionParts(body && body.expectedCurrent)
    const target = stableVersionParts(body && body.version)
    if (!body || body.name !== PACKAGE_NAME || !current || !target) {
      return rollbackResponse(400, { ok: false, error: { code: 'invalid-rollback-request', message: 'A package name, target version and current version are required.' } })
    }
    if (compareStableVersions(target, current) >= 0) {
      return rollbackResponse(400, { ok: false, error: { code: 'invalid-rollback-target', message: 'Rollback target must be older than the current version.' } })
    }
    const fromVersion = body.expectedCurrent
    const toVersion = body.version
    const manager = typeof this.ctx.get === 'function' ? this.ctx.get('pluginManager') : undefined
    if (!manager || typeof manager.listBundles !== 'function' || typeof manager.removeBundle !== 'function' || typeof manager.installBundle !== 'function') {
      return rollbackResponse(503, { ok: false, error: { code: 'plugin-manager-unavailable', message: 'The DSH plugin manager is not available.' } })
    }

    let listed
    try {
      listed = await manager.listBundles({ names: [PACKAGE_NAME] })
    } catch (error) {
      return rollbackResponse(500, { ok: false, error: { code: 'rollback-preflight-failed', message: failureText(error) } })
    }
    const installed = Array.isArray(listed) ? listed.find(bundle => bundle && bundle.name === PACKAGE_NAME) : undefined
    if (!installed || installed.installed !== true) {
      return rollbackResponse(409, { ok: false, error: { code: 'rollback-not-installed', message: `${PACKAGE_NAME} is not installed in this profile.` } })
    }
    if (installed.version !== fromVersion) {
      return rollbackResponse(409, {
        ok: false,
        error: { code: 'rollback-stale', message: `Installed version is ${String(installed.version)}, not ${fromVersion}.` },
        installed: installed.version,
      })
    }
    if (installed.readOnlyReason !== undefined || installed.removable === false) {
      return rollbackResponse(409, { ok: false, error: { code: 'rollback-not-removable', message: 'This bundle cannot be replaced in the current profile.' } })
    }

    let removal
    try {
      removal = await manager.removeBundle(PACKAGE_NAME)
    } catch (error) {
      return rollbackResponse(502, { ok: false, error: { code: 'rollback-remove-failed', message: failureText(error) } })
    }
    if (changeFailed(removal)) {
      return rollbackResponse(502, {
        ok: false,
        error: { code: 'rollback-remove-failed', message: failureText(removal && removal.error && (removal.error.diagnostic || removal.error.code), 'Could not remove the current version.') },
        removal,
      })
    }

    const installOptions = version => ({
      enabled: true,
      saveExact: true,
      expected: { name: PACKAGE_NAME, version },
    })
    let result
    let installError
    try {
      result = await manager.installBundle(`${PACKAGE_NAME}@${toVersion}`, installOptions(toVersion))
    } catch (error) {
      installError = error
    }
    if (installError !== undefined || changeFailed(result)) {
      const message = installError !== undefined
        ? failureText(installError)
        : failureText(result && result.error && (result.error.diagnostic || result.error.code), 'Could not install the rollback target.')
      let restore
      let restoreError
      try {
        restore = await manager.installBundle(`${PACKAGE_NAME}@${fromVersion}`, installOptions(fromVersion))
      } catch (error) {
        restoreError = error
      }
      const restored = restoreError === undefined && !changeFailed(restore)
      return rollbackResponse(502, {
        ok: false,
        error: {
          code: restored ? 'rollback-install-failed' : 'rollback-failed-restore-failed',
          message: restored ? message : `${message}; restoring ${fromVersion} also failed: ${failureText(restoreError || (restore && restore.error), 'unknown error')}`,
        },
        value: {
          from: fromVersion,
          to: toVersion,
          step: 'install',
          removed: removal,
          result: result || null,
          restore: restore || null,
          restored,
        },
      })
    }
    return rollbackResponse(200, {
      ok: true,
      value: { from: fromVersion, to: toVersion, step: 'install', result, removed: removal },
    })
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
