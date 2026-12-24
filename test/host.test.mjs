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

test('apply registers one owner-only summary route and serves JSON', async () => {
  let registered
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
        connection: { fetch: { register(route) { registered = route; return async () => {} } } },
      })
    },
  }

  apply(ctx)
  assert.equal(registered.path, '/api/token-ledger/summary')
  assert.deepEqual(registered.methods, ['GET'])
  assert.equal(registered.requestBody, 'buffered')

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
