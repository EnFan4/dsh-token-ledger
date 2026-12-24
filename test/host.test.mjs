import test from 'node:test'
import assert from 'node:assert/strict'

import { apply, TokenLedger } from '../index.js'

const usageMessage = (seq, inputTokens, outputTokens) => ({
  type: 'assistant/message',
  seq,
  time: 1000 + seq,
  data: {
    turn: 1,
    step: 1,
    usage: { inputTokens, outputTokens },
    stream: [],
    message: { source: { provider: 'p', model: 'm' } },
  },
})

test('apply registers the owner-only summary and rollback routes', async () => {
  const routes = []
  const reads = []
  const ctx = {
    sessionQuery: {
      listSessions: async () => [{ header: { id: 's1', createdAt: 1, cwd: 'E:\\work\\one' }, live: false, persisted: true }],
      readSession: async (id) => {
        reads.push(id)
        return { events: [usageMessage(0, 100, 20)], inheritedEventCount: 0 }
      },
    },
    get(name) {
      if (name === 'sessionPersistence') {
        return { stat: async () => ({ revision: 'rev-1' }) }
      }
      return undefined
    },
    inject(services, callback) {
      assert.deepEqual(services, ['connection'])
      callback({
        effect(fn) { fn() },
        connection: { fetch: { register(route) { routes.push(route); return async () => {} } } },
      })
    },
  }

  apply(ctx)
  assert.equal(routes.length, 2)
  const registered = routes.find(route => route.path === '/api/token-ledger/summary')
  const rollback = routes.find(route => route.path === '/api/token-ledger/rollback')
  assert.equal(registered.path, '/api/token-ledger/summary')
  assert.deepEqual(registered.methods, ['GET'])
  assert.equal(registered.requestBody, 'buffered')
  assert.deepEqual(rollback.methods, ['POST'])
  assert.equal(rollback.requestBody, 'buffered')

  const response = await registered.fetch(new Request('http://127.0.0.1/api/token-ledger/summary'))
  assert.equal(response.status, 200)
  assert.equal(response.headers.get('cache-control'), 'no-store')
  const body = await response.json()
  assert.equal(body.totals.totalTokens, 120)
  assert.equal(body.totals.sessionCount, 1)
  assert.equal(body.sessions[0].workspace, 'one')
  assert.equal(reads.length, 1)

  // A second read with an unchanged persistence revision reuses the cache.
  await registered.fetch(new Request('http://127.0.0.1/api/token-ledger/summary'))
  assert.equal(reads.length, 1)

  // An explicit refresh bypasses the cache.
  await registered.fetch(new Request('http://127.0.0.1/api/token-ledger/summary?refresh=1'))
  assert.equal(reads.length, 2)
})

test('live sessions are read from the session store and cached by sequence', async () => {
  const liveEvents = [usageMessage(0, 50, 7)]
  let snapshotCalls = 0
  const liveSession = {
    seq: 8,
    inheritedEventCount: 0,
    snapshotEvents() {
      snapshotCalls += 1
      return liveEvents
    },
  }
  let persistenceStats = 0
  const ctx = {
    sessionQuery: {
      listSessions: async () => [{ header: { id: 'live-1', createdAt: 1, cwd: 'E:\\work\\live', origin: 'subagent' }, live: true, persisted: false }],
      readSession: async () => { throw new Error('live session should not need a persistence read') },
    },
    get(name) {
      if (name === 'sessions') return { get: id => (id === 'live-1' ? liveSession : undefined) }
      if (name === 'sessionPersistence') {
        return { stat: async () => { persistenceStats += 1; return { revision: 'unused' } } }
      }
      return undefined
    },
  }
  const ledger = new TokenLedger(ctx)
  const first = await ledger.summary()
  assert.equal(first.totals.totalTokens, 57)
  assert.equal(first.sessions[0].live, true)
  assert.equal(first.sessions[0].origin, 'subagent')
  assert.equal(first.sessions[0].workspace, 'live')
  assert.equal(snapshotCalls, 1)
  assert.equal(persistenceStats, 0)

  const second = await ledger.summary()
  assert.equal(second.totals.totalTokens, 57)
  assert.equal(snapshotCalls, 1)
})

test('a session read failure is isolated and reported as skipped', async () => {
  const ctx = {
    sessionQuery: {
      listSessions: async () => [
        { header: { id: 'ok', createdAt: 1, cwd: 'E:\\work\\ok' }, live: false, persisted: true },
        { header: { id: 'bad', createdAt: 1, cwd: 'E:\\work\\bad' }, live: false, persisted: true },
      ],
      readSession: async (id) => {
        if (id === 'bad') {
          const error = new Error('unsupported log')
          error.code = 'SESSION_FORMAT_UNSUPPORTED'
          throw error
        }
        return { events: [usageMessage(0, 10, 3)], inheritedEventCount: 0 }
      },
    },
    get() { return undefined },
  }
  const summary = await new TokenLedger(ctx).summary()
  assert.equal(summary.totals.sessionCount, 1)
  assert.equal(summary.totals.totalTokens, 13)
  assert.deepEqual(summary.skipped, [{ id: 'bad', workspace: 'bad', error: 'SESSION_FORMAT_UNSUPPORTED' }])
})

test('the route returns a JSON failure instead of throwing', async () => {
  const ledger = new TokenLedger({
    sessionQuery: { listSessions: async () => { throw new Error('storage unavailable') } },
    get() { return undefined },
  })
  const response = await ledger.handle(new Request('http://127.0.0.1/api/token-ledger/summary'))
  assert.equal(response.status, 500)
  const body = await response.json()
  assert.equal(body.error, 'token-ledger/summary-failed')
})

test('non-GET methods are refused', async () => {
  const ledger = new TokenLedger({})
  const response = await ledger.handle(new Request('http://127.0.0.1/api/token-ledger/summary', { method: 'POST' }))
  assert.equal(response.status, 405)
})

test('the route parses range, end, and timezone query parameters', async () => {
  const message = {
    ...usageMessage(0, 100, 20),
    time: Date.parse('2026-12-24T04:15:00.000Z'), // 2026-12-24 12:15 at UTC+8
  }
  const ledger = new TokenLedger({
    sessionQuery: {
      listSessions: async () => [{ header: { id: 's1', createdAt: 1, cwd: 'E:\\work\\one' }, live: false, persisted: true }],
      readSession: async () => ({ events: [message], inheritedEventCount: 0 }),
    },
    get() { return undefined },
  })
  const selected = await ledger.handle(new Request('http://127.0.0.1/api/token-ledger/summary?range=day&end=2026-12-24&tz=-480'))
  assert.equal(selected.status, 200)
  const body = await selected.json()
  assert.equal(body.period.mode, 'day')
  assert.equal(body.period.endDate, '2026-12-24')
  assert.equal(body.totals.totalTokens, 120)
  assert.equal(body.series.length, 24)
  assert.equal(body.series[12].tokens, 120)

  const otherDay = await ledger.handle(new Request('http://127.0.0.1/api/token-ledger/summary?range=day&end=2026-12-23&tz=-480'))
  const otherBody = await otherDay.json()
  assert.equal(otherBody.totals.totalTokens, 0)
  assert.equal(otherBody.series.length, 24)

  const week = await ledger.handle(new Request('http://127.0.0.1/api/token-ledger/summary?range=7d&end=2026-12-24&tz=-480'))
  const weekBody = await week.json()
  assert.equal(weekBody.period.startDate, '2026-12-18')
  assert.equal(weekBody.series.length, 7)
  assert.equal(weekBody.series[6].tokens, 120)
})

test('the route forwards the IANA timezone name for DST-aware buckets', async () => {
  const message = {
    ...usageMessage(0, 100, 20),
    time: Date.parse('2026-07-01T04:30:00.000Z'), // 2026-07-01 00:30 EDT in New York
  }
  const ledger = new TokenLedger({
    sessionQuery: {
      listSessions: async () => [{ header: { id: 's1', createdAt: 1, cwd: 'E:\\work\\one' }, live: false, persisted: true }],
      readSession: async () => ({ events: [message], inheritedEventCount: 0 }),
    },
    get() { return undefined },
  })
  const response = await ledger.handle(new Request('http://127.0.0.1/api/token-ledger/summary?range=day&end=2026-07-01&tz=300&tzName=America%2FNew_York'))
  const body = await response.json()
  assert.equal(body.period.timeZone, 'America/New_York')
  assert.equal(body.totals.totalTokens, 120)
  assert.equal(body.series[0].tokens, 120)
  assert.equal(body.pricingModels.length, 1)
})

const packageName = '@enfan/dsh-token-ledger'
const rollbackPayload = { name: packageName, version: '1.25.3', expectedCurrent: '1.25.4' }
const rollbackRequest = (payload = rollbackPayload, method = 'POST') => new Request('http://127.0.0.1/api/token-ledger/rollback', {
  method,
  headers: { 'content-type': 'application/json' },
  body: method === 'POST' ? JSON.stringify(payload) : undefined,
})
const rollbackLedger = manager => new TokenLedger({
  get(name) { return name === 'pluginManager' ? manager : undefined },
})

test('rollback removes the current version and installs the exact older version', async () => {
  const calls = []
  const manager = {
    async listBundles(options) {
      calls.push(['list', options])
      return [{ name: packageName, installed: true, version: '1.25.4', removable: true }]
    },
    async removeBundle(name) {
      calls.push(['remove', name])
      return { changed: true, application: 'applied', stage: 'remove', target: name }
    },
    async installBundle(spec, options) {
      calls.push(['install', spec, options])
      return { changed: true, application: 'applied', stage: 'install', target: packageName, version: options.expected.version }
    },
  }
  const response = await rollbackLedger(manager).rollback(rollbackRequest())
  assert.equal(response.status, 200)
  assert.equal(response.headers.get('cache-control'), 'no-store')
  const body = await response.json()
  assert.equal(body.ok, true)
  assert.equal(body.value.from, '1.25.4')
  assert.equal(body.value.to, '1.25.3')
  assert.equal(body.value.result.application, 'applied')
  assert.deepEqual(calls, [
    ['list', { names: [packageName] }],
    ['remove', packageName],
    ['install', packageName + '@1.25.3', { enabled: true, saveExact: true, expected: { name: packageName, version: '1.25.3' } }],
  ])
})

test('rollback validates its request before touching the installed bundle', async () => {
  let touched = false
  const manager = {
    async listBundles() { touched = true; return [] },
    async removeBundle() { touched = true },
    async installBundle() { touched = true },
  }
  const ledger = rollbackLedger(manager)
  assert.equal((await ledger.rollback(rollbackRequest(undefined, 'GET'))).status, 405)
  assert.equal((await ledger.rollback(new Request('http://127.0.0.1/api/token-ledger/rollback', { method: 'POST', body: '{bad' }))).status, 400)
  const wrongName = await ledger.rollback(rollbackRequest({ ...rollbackPayload, name: '@enfan/other' }))
  assert.equal(wrongName.status, 400)
  assert.equal((await wrongName.json()).error.code, 'invalid-rollback-request')
  for (const version of ['1.25.4', '1.25.5', 'latest', '1.25.3-beta.1']) {
    const response = await ledger.rollback(rollbackRequest({ ...rollbackPayload, version }))
    assert.equal(response.status, 400)
  }
  assert.equal(touched, false)
})

test('rollback refuses a stale current version or a non-removable bundle', async () => {
  const calls = []
  const manager = {
    async listBundles() { return [{ name: packageName, installed: true, version: '1.25.5', removable: true }] },
    async removeBundle(name) { calls.push(name) },
    async installBundle() { calls.push('install') },
  }
  const stale = await rollbackLedger(manager).rollback(rollbackRequest())
  assert.equal(stale.status, 409)
  const staleBody = await stale.json()
  assert.equal(staleBody.error.code, 'rollback-stale')
  assert.equal(staleBody.installed, '1.25.5')
  assert.equal((await rollbackLedger({
    async listBundles() { return [{ name: packageName, installed: true, version: '1.25.4', removable: false }] },
    async removeBundle() { calls.push('should-not-remove') },
    async installBundle() {},
  }).rollback(rollbackRequest())).status, 409)
  assert.deepEqual(calls, [])
})

test('a failed rollback installation restores the version that was removed', async () => {
  const calls = []
  const manager = {
    async listBundles() { return [{ name: packageName, installed: true, version: '1.25.4', removable: true }] },
    async removeBundle(name) {
      calls.push(['remove', name])
      return { changed: true, application: 'applied', stage: 'remove', target: name }
    },
    async installBundle(spec, options) {
      calls.push(['install', spec])
      if (spec.endsWith('@1.25.3')) {
        return { changed: false, application: 'failed', stage: 'install', target: packageName, error: { code: 'not-found', diagnostic: 'target version unavailable' } }
      }
      return { changed: true, application: 'applied', stage: 'install', target: packageName, version: options.expected.version }
    },
  }
  const response = await rollbackLedger(manager).rollback(rollbackRequest())
  assert.equal(response.status, 502)
  const body = await response.json()
  assert.equal(body.ok, false)
  assert.equal(body.error.code, 'rollback-install-failed')
  assert.match(body.error.message, /target version unavailable/)
  assert.equal(body.value.restored, true)
  assert.equal(body.value.restore.application, 'applied')
  assert.deepEqual(calls, [
    ['remove', packageName],
    ['install', packageName + '@1.25.3'],
    ['install', packageName + '@1.25.4'],
  ])
})

test('rollback reports when restoring the previous version also fails', async () => {
  const manager = {
    async listBundles() { return [{ name: packageName, installed: true, version: '1.25.4', removable: true }] },
    async removeBundle(name) { return { changed: true, application: 'applied', stage: 'remove', target: name } },
    async installBundle(spec) {
      if (spec.endsWith('@1.25.3')) throw new Error('target download failed')
      throw new Error('registry offline')
    },
  }
  const response = await rollbackLedger(manager).rollback(rollbackRequest())
  assert.equal(response.status, 502)
  const body = await response.json()
  assert.equal(body.error.code, 'rollback-failed-restore-failed')
  assert.match(body.error.message, /registry offline/)
  assert.equal(body.value.restored, false)
})
