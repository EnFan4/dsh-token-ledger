import test from 'node:test'
import assert from 'node:assert/strict'

import {
  buildPeriod,
  buildSessionResult,
  foldUsage,
  localDateString,
  localDateToUtcMs,
  summarizeRange,
  summarizeSessions,
  workspaceName,
} from '../aggregate.js'

const message = (seq, turn, step, usage, provider = 'deepseek-account', model = 'deepseek-flash') => ({
  type: 'assistant/message',
  seq,
  time: 1000 + seq,
  data: {
    turn,
    step,
    usage,
    stream: [],
    message: { source: { provider, model } },
  },
})

const attempt = (seq, turn, step, usage) => ({
  type: 'assistant/attempt',
  seq,
  time: 1000 + seq,
  data: {
    turn,
    step,
    stream: [{ type: 'chunk', time: 1000 + seq, chunk: { type: 'usage', usage } }],
  },
})

test('folds provider usage into the four disjoint buckets', () => {
  const result = foldUsage([
    { type: 'step/start', seq: 0, time: 1, data: { turn: 1, step: 1 } },
    message(1, 1, 1, {
      inputTokens: 1000,
      outputTokens: 200,
      cacheReadTokens: 300,
      cacheWriteTokens: 40,
      reasoningTokens: 120,
    }),
  ])

  assert.deepEqual(result.totals, {
    uncachedInputTokens: 1000,
    cacheReadTokens: 300,
    cacheWriteTokens: 40,
    outputTokens: 200,
    totalTokens: 1540,
  })
  assert.equal(result.requests, 1)
  assert.equal(result.models.length, 1)
  assert.equal(result.models[0].key, 'deepseek-account/deepseek-flash')
  // reasoningTokens is a part of output, never an extra bucket.
  assert.equal(result.totals.totalTokens, 1540)
})

test('an attempt usage followed by its message replaces rather than adds', () => {
  const result = foldUsage([
    attempt(1, 1, 1, { inputTokens: 100, outputTokens: 20, cacheReadTokens: 10 }),
    message(2, 1, 1, { inputTokens: 100, outputTokens: 25, cacheReadTokens: 10 }),
  ])

  assert.deepEqual(result.totals, {
    uncachedInputTokens: 100,
    cacheReadTokens: 10,
    cacheWriteTokens: 0,
    outputTokens: 25,
    totalTokens: 135,
  })
  assert.equal(result.requests, 1)
})

test('a retry in the same step contributes another billed attempt', () => {
  const result = foldUsage([
    attempt(1, 1, 1, { inputTokens: 100, outputTokens: 10 }),
    { type: 'llm/retry-started', seq: 2, time: 1002, data: { turn: 1, step: 1 } },
    attempt(3, 1, 1, { inputTokens: 50, outputTokens: 5 }),
    message(4, 1, 1, { inputTokens: 50, outputTokens: 8, cacheReadTokens: 20 }),
  ])

  assert.deepEqual(result.totals, {
    uncachedInputTokens: 150,
    cacheReadTokens: 20,
    cacheWriteTokens: 0,
    outputTokens: 18,
    totalTokens: 188,
  })
  assert.equal(result.requests, 2)
})

test('a retry for another step does not clear the open replacement slot', () => {
  const result = foldUsage([
    attempt(1, 1, 1, { inputTokens: 100, outputTokens: 10 }),
    { type: 'llm/retry-started', seq: 2, time: 1002, data: { turn: 2, step: 1 } },
    message(3, 1, 1, { inputTokens: 100, outputTokens: 12 }),
  ])
  assert.equal(result.totals.totalTokens, 112)
  assert.equal(result.requests, 1)
})

test('fork-inherited prefix events are never counted by the child', () => {
  const result = foldUsage([
    {
      type: 'request/header',
      seq: 0,
      time: 1000,
      data: { header: { config: { provider: 'aliyun', model: 'deepseek-v4.1-flash-1017' } } },
    },
    message(1, 1, 1, { inputTokens: 100, outputTokens: 10 }, 'deepseek-account', 'deepseek-flash'),
    // First own event: an attempt that uses the inherited request route.
    attempt(2, 2, 1, { inputTokens: 30, outputTokens: 6 }),
  ], 2)

  assert.equal(result.requests, 1)
  assert.deepEqual(result.totals, {
    uncachedInputTokens: 30,
    cacheReadTokens: 0,
    cacheWriteTokens: 0,
    outputTokens: 6,
    totalTokens: 36,
  })
  assert.equal(result.models[0].key, 'aliyun/deepseek-v4.1-flash-1017')
})

test('a mid-step fork counts only the growth beyond its inherited attempt sample', () => {
  const result = foldUsage([
    {
      type: 'request/header',
      seq: 0,
      time: 1000,
      data: { header: { config: { provider: 'deepseek-account', model: 'deepseek-flash' } } },
    },
    attempt(1, 1, 1, { inputTokens: 100, outputTokens: 20 }),
    message(2, 1, 1, { inputTokens: 100, outputTokens: 25 }),
  ], 2)

  assert.equal(result.requests, 0)
  assert.deepEqual(result.totals, {
    uncachedInputTokens: 0,
    cacheReadTokens: 0,
    cacheWriteTokens: 0,
    outputTokens: 5,
    totalTokens: 5,
  })
})

test('a mid-step fork with an unchanged settled usage adds nothing to the child', () => {
  const result = foldUsage([
    {
      type: 'request/header',
      seq: 0,
      time: 1000,
      data: { header: { config: { provider: 'deepseek-account', model: 'deepseek-flash' } } },
    },
    attempt(1, 1, 1, { inputTokens: 100, outputTokens: 20 }),
    message(2, 1, 1, { inputTokens: 100, outputTokens: 20 }),
    message(3, 2, 1, { inputTokens: 30, outputTokens: 4 }),
  ], 2)

  assert.equal(result.requests, 1)
  assert.deepEqual(result.totals, {
    uncachedInputTokens: 30,
    cacheReadTokens: 0,
    cacheWriteTokens: 0,
    outputTokens: 4,
    totalTokens: 34,
  })
})

test('message source wins over the active request header for model attribution', () => {
  const result = foldUsage([
    { type: 'request/header', seq: 0, time: 1000, data: { header: { config: { provider: 'p1', model: 'm1' } } } },
    message(1, 1, 1, { inputTokens: 10, outputTokens: 2 }, 'p2', 'm2'),
  ])
  assert.equal(result.models[0].key, 'p2/m2')
})

test('model/selection supplies a fallback route when no request header exists', () => {
  const result = foldUsage([
    {
      type: 'model/selection',
      seq: 0,
      time: 1000,
      data: { next: { provider: 'tokenbank', model: 'Claude-Haiku-5.5' }, lastUsed: null },
    },
    attempt(1, 1, 1, { inputTokens: 9, outputTokens: 3 }),
  ])
  assert.equal(result.models[0].key, 'tokenbank/Claude-Haiku-5.5')
})

test('malformed or absent usage is ignored', () => {
  const result = foldUsage([
    message(1, 1, 1, undefined),
    {
      type: 'assistant/message',
      seq: 2,
      time: 1002,
      data: { turn: 1, step: 2, usage: { inputTokens: -1, outputTokens: 4 } },
    },
    attempt(3, 2, 1, { inputTokens: 'bad', outputTokens: 2 }),
  ])
  assert.equal(result.requests, 0)
  assert.equal(result.totals.totalTokens, 0)
})

test('workspaceName handles Windows and POSIX directories', () => {
  assert.equal(workspaceName('E:\\工作区\\project\\'), 'project')
  assert.equal(workspaceName('/home/me/repo'), 'repo')
  assert.equal(workspaceName(''), null)
  assert.equal(workspaceName(undefined), null)
})

test('buildSessionResult reads title, activity, and own usage', () => {
  const record = {
    header: {
      id: 'session-child',
      createdAt: 900,
      cwd: 'E:\\work\\alpha',
      origin: 'subagent',
      parentSession: 'session-parent',
    },
  }
  const events = [
    { type: 'session/title', seq: 0, time: 950, data: { title: 'Earlier title' } },
    message(1, 1, 1, { inputTokens: 50, outputTokens: 10 }, 'p', 'm'),
    { type: 'session/title', seq: 2, time: 1100, data: { title: 'Latest title' } },
  ]
  const result = buildSessionResult(record, events, 0, { live: true, persisted: true })

  assert.equal(result.id, 'session-child')
  assert.equal(result.title, 'Latest title')
  assert.equal(result.workspace, 'alpha')
  assert.equal(result.createdAt, 900)
  assert.equal(result.lastActiveAt, 1100)
  assert.equal(result.origin, 'subagent')
  assert.equal(result.parentSession, 'session-parent')
  assert.equal(result.live, true)
  assert.equal(result.totals.totalTokens, 60)
})

test('summarizeSessions merges models, counts sessions, and keeps skipped rows', () => {
  const first = buildSessionResult(
    { header: { id: 's1', createdAt: 1, cwd: 'E:\\w\\one' } },
    [message(0, 1, 1, { inputTokens: 100, outputTokens: 10 }, 'p', 'm')],
  )
  const second = buildSessionResult(
    { header: { id: 's2', createdAt: 2, cwd: 'E:\\w\\two' } },
    [
      { type: 'request/header', seq: 0, time: 3, data: { header: { config: { provider: 'p', model: 'm' } } } },
      attempt(1, 1, 1, { inputTokens: 50, outputTokens: 5 }),
      message(2, 2, 1, { inputTokens: 20, outputTokens: 4 }, 'q', 'n'),
    ],
  )
  const summary = summarizeSessions(
    [first, second],
    [{ id: 'broken', workspace: 'bad', error: 'read-failed' }],
    12345,
  )

  assert.equal(summary.generatedAt, 12345)
  assert.equal(summary.totals.totalTokens, 189)
  assert.equal(summary.totals.requests, 3)
  assert.equal(summary.totals.sessionCount, 2)
  assert.equal(summary.totals.activeSessionCount, 2)
  assert.equal(summary.totals.modelCount, 2)
  assert.equal(summary.models[0].key, 'p/m')
  assert.equal(summary.models[0].totalTokens, 165)
  assert.equal(summary.models[0].requests, 2)
  assert.equal(summary.models[1].key, 'q/n')
  assert.equal(summary.models[1].totalTokens, 24)
  assert.equal(summary.sessions[0].id, 's1')
  assert.equal(summary.sessions[1].id, 's2')
  assert.equal(summary.skipped.length, 1)
  assert.equal(summary.skipped[0].id, 'broken')
})

test('replacement that changes route moves the attempt to the new model', () => {
  const result = foldUsage([
    attempt(1, 1, 1, { inputTokens: 100, outputTokens: 10 }),
    message(2, 1, 1, { inputTokens: 100, outputTokens: 12 }, 'p2', 'm2'),
  ])
  assert.equal(result.models.length, 1)
  assert.equal(result.models[0].key, 'p2/m2')
  assert.equal(result.models[0].totalTokens, 112)
  assert.equal(result.requests, 1)
})

test('foldUsage keeps one final sample per settled attempt with the message timestamp', () => {
  const result = foldUsage([
    attempt(1, 1, 1, { inputTokens: 100, outputTokens: 10 }),
    { ...message(2, 1, 1, { inputTokens: 100, outputTokens: 15 }), time: 2000 },
    { type: 'llm/retry-started', seq: 3, time: 2500, data: { turn: 1, step: 2 } },
    { ...attempt(4, 1, 2, { inputTokens: 50, outputTokens: 5 }), time: 3000 },
    { ...message(5, 1, 2, { inputTokens: 50, outputTokens: 8 }), time: 4000 },
  ])

  assert.equal(result.requests, 2)
  assert.equal(result.samples.length, 2)
  assert.equal(result.samples[0].time, 2000)
  assert.equal(result.samples[0].buckets.outputTokens, 15)
  assert.equal(result.samples[0].countsRequest, true)
  assert.equal(result.samples[1].time, 4000)
  assert.equal(result.samples[1].buckets.outputTokens, 8)
  assert.equal(result.samples[1].countsRequest, true)
})

test('a mid-step fork growth sample is attributed without counting a second request', () => {
  const result = foldUsage([
    { type: 'request/header', seq: 0, time: 10, data: { header: { config: { provider: 'p', model: 'm' } } } },
    { ...attempt(1, 1, 1, { inputTokens: 100, outputTokens: 20 }), time: 1000 },
    { ...message(2, 1, 1, { inputTokens: 100, outputTokens: 25 }, 'p', 'm'), time: 2000 },
  ], 2)
  assert.equal(result.requests, 0)
  assert.equal(result.samples.length, 1)
  assert.equal(result.samples[0].countsRequest, false)
  assert.equal(result.samples[0].time, 2000)
  assert.equal(result.samples[0].buckets.outputTokens, 5)
})

test('an inherited attempt updated twice contributes only the final growth beyond the inherited baseline', () => {
  const result = foldUsage([
    { type: 'request/header', seq: 0, time: 10, data: { header: { config: { provider: 'p', model: 'm' } } } },
    { ...attempt(1, 1, 1, { inputTokens: 100, outputTokens: 20 }), time: 900 }, // inherited prefix (seq < 2)
    { ...attempt(2, 1, 1, { inputTokens: 100, outputTokens: 25 }), time: 1000 },
    { ...message(3, 1, 1, { inputTokens: 100, outputTokens: 30 }, 'p', 'm'), time: 2000 },
  ], 2)
  assert.equal(result.totals.totalTokens, 10)
  assert.equal(result.totals.outputTokens, 10)
  assert.equal(result.totals.uncachedInputTokens, 0)
  assert.equal(result.requests, 0)
  assert.equal(result.samples.length, 1)
  assert.equal(result.samples[0].countsRequest, false)
  assert.equal(result.samples[0].time, 2000)
  assert.equal(result.samples[0].buckets.outputTokens, 10)
})

test('buildPeriod resolves day, 7d, 30d and all windows in local time', () => {
  const tz = -480 // UTC+8
  const day = buildPeriod({ mode: 'day', endDate: '2026-12-24', tzOffset: tz, now: Date.UTC(2026, 11, 24, 4) })
  assert.equal(day.startDate, '2026-12-24')
  assert.equal(day.endDate, '2026-12-24')
  assert.equal(day.startMs, Date.UTC(2026, 11, 23, 16))
  assert.equal(day.endMs, Date.UTC(2026, 11, 24, 16))
  assert.equal(day.seriesKind, 'hour')

  const week = buildPeriod({ mode: '7d', endDate: '2026-12-24', tzOffset: tz })
  assert.equal(week.startDate, '2026-12-18')
  assert.equal(week.endDate, '2026-12-24')
  assert.equal(week.seriesKind, 'day')

  const month = buildPeriod({ mode: '30d', endDate: '2026-12-24', tzOffset: tz })
  assert.equal(month.startDate, '2026-11-25')
  assert.equal(month.endDate, '2026-12-24')

  const all = buildPeriod({ mode: 'all', tzOffset: tz })
  assert.deepEqual(
    { startDate: all.startDate, endDate: all.endDate, startMs: all.startMs, endMs: all.endMs },
    { startDate: null, endDate: null, startMs: null, endMs: null },
  )

  // Invalid end dates fall back to "today" in the viewer's timezone.
  const fallback = buildPeriod({ mode: 'day', endDate: 'not-a-date', tzOffset: tz, now: Date.UTC(2026, 11, 24, 4) })
  assert.equal(fallback.endDate, '2026-12-24')
  // 2026-12-24 04:30 UTC is still 2026-12-23 in UTC-5.
  const fallbackWest = buildPeriod({ mode: 'day', endDate: undefined, tzOffset: 300, now: Date.UTC(2026, 11, 24, 4, 30) })
  assert.equal(fallbackWest.endDate, '2026-12-23')
})

test('local date helpers handle timezone boundaries', () => {
  const tz = -480
  assert.equal(localDateString(Date.UTC(2026, 11, 23, 15, 59), tz), '2026-12-23')
  assert.equal(localDateString(Date.UTC(2026, 11, 23, 16, 0), tz), '2026-12-24')
  assert.equal(localDateToUtcMs('2026-12-24', tz), Date.UTC(2026, 11, 23, 16))
})

test('buildPeriod uses DST-aware IANA timezone boundaries for historical dates', () => {
  const summer = buildPeriod({
    mode: 'day', endDate: '2026-07-01', tzOffset: 300, timeZone: 'America/New_York', now: Date.UTC(2026, 11, 24, 4),
  })
  // July 1 in New York is EDT (UTC-4), regardless of the current December offset (+300).
  assert.equal(summer.startMs, Date.UTC(2026, 6, 1, 4))
  assert.equal(summer.endMs, Date.UTC(2026, 6, 2, 4))
  assert.equal(summer.timeZone, 'America/New_York')

  const winter = buildPeriod({ mode: 'day', endDate: '2026-01-15', tzOffset: 300, timeZone: 'America/New_York' })
  assert.equal(winter.startMs, Date.UTC(2026, 0, 15, 5))
  assert.equal(winter.endMs, Date.UTC(2026, 0, 16, 5))

  // An unknown zone name falls back to the numeric offset without throwing.
  const fallback = buildPeriod({ mode: 'day', endDate: '2026-07-01', tzOffset: 300, timeZone: 'Not/AZone' })
  assert.equal(fallback.timeZone, null)
  assert.equal(fallback.startMs, Date.UTC(2026, 6, 1, 5))
})

const bucket = (input, output = 0, cacheRead = 0) => ({
  uncachedInputTokens: input,
  cacheReadTokens: cacheRead,
  cacheWriteTokens: 0,
  outputTokens: output,
})

const sampleAt = (iso, key, buckets, countsRequest = true) => {
  const [provider, model] = key.split('/')
  return { time: Date.parse(iso), key, provider, model, buckets, countsRequest }
}

function rangeFixture() {
  const a = sampleAt('2026-12-23T15:30:00.000Z', 'p/m', bucket(100)) // Dec 23 23:30 UTC+8
  const b = sampleAt('2026-12-23T16:30:00.000Z', 'p/m', bucket(200, 40)) // Dec 24 00:30 UTC+8
  const c = sampleAt('2026-12-24T04:15:00.000Z', 'q/n', bucket(60)) // Dec 24 12:15 UTC+8
  return [
    { id: 's1', title: 'One', workspace: 'w1', lastActiveAt: a.time, live: true, models: [], samples: [a, b] },
    { id: 's2', title: 'Two', workspace: 'w2', lastActiveAt: c.time, models: [], samples: [c] },
    { id: 's3', title: 'Empty', workspace: 'w3', lastActiveAt: null, models: [], samples: [] },
  ]
}

test('summarizeRange single-day window uses local midnight boundaries and hourly buckets', () => {
  const summary = summarizeRange(rangeFixture(), [], {
    mode: 'day', endDate: '2026-12-24', tzOffset: -480, now: Date.UTC(2026, 11, 24, 4, 30),
  })
  assert.equal(summary.totals.totalTokens, 300)
  assert.equal(summary.totals.requests, 2)
  assert.equal(summary.totals.sessionCount, 2)
  assert.equal(summary.models[0].key, 'p/m')
  assert.equal(summary.models[0].totalTokens, 240)
  assert.equal(summary.models[1].totalTokens, 60)
  assert.deepEqual(summary.sessions.map(session => session.id), ['s1', 's2'])
  assert.equal(summary.series.length, 24)
  assert.equal(summary.series[0].tokens, 240)
  assert.equal(summary.series[0].requests, 1)
  assert.equal(summary.series[12].tokens, 60)
  assert.equal(summary.series[12].label, '12:00')
  assert.equal(summary.series.slice(1, 12).reduce((sum, point) => sum + point.tokens, 0), 0)
  assert.deepEqual(
    { mode: summary.period.mode, startDate: summary.period.startDate, endDate: summary.period.endDate, seriesKind: summary.period.seriesKind },
    { mode: 'day', startDate: '2026-12-24', endDate: '2026-12-24', seriesKind: 'hour' },
  )
})

test('summarizeRange 7d and 30d windows include the end date and zero-fill days', () => {
  const week = summarizeRange(rangeFixture(), [], { mode: '7d', endDate: '2026-12-24', tzOffset: -480 })
  assert.equal(week.totals.totalTokens, 400)
  assert.equal(week.totals.requests, 3)
  assert.equal(week.period.startDate, '2026-12-18')
  assert.equal(week.series.length, 7)
  assert.equal(week.series[5].key, '2026-12-23')
  assert.equal(week.series[5].tokens, 100)
  assert.equal(week.series[6].key, '2026-12-24')
  assert.equal(week.series[6].tokens, 300)
  assert.equal(week.series.slice(0, 5).reduce((sum, point) => sum + point.tokens, 0), 0)

  const month = summarizeRange(rangeFixture(), [], { mode: '30d', endDate: '2026-12-24', tzOffset: -480 })
  assert.equal(month.totals.totalTokens, 400)
  assert.equal(month.period.startDate, '2026-11-25')
  assert.equal(month.series.length, 30)
  assert.equal(month.series[29].key, '2026-12-24')
  assert.equal(month.series[29].tokens, 300)
})

test('summarizeRange all-time and timezone shifts attribute samples correctly', () => {
  const all = summarizeRange(rangeFixture(), [], { mode: 'all', tzOffset: -480 })
  assert.equal(all.totals.totalTokens, 400)
  assert.equal(all.period.startDate, '2026-12-23')
  assert.equal(all.period.endDate, '2026-12-24')
  assert.deepEqual(all.series.map(point => [point.key, point.tokens]), [['2026-12-23', 100], ['2026-12-24', 300]])

  // In UTC, sample B (23rd 16:30 UTC) moves to the previous day; only C remains on the 24th.
  const utcDay = summarizeRange(rangeFixture(), [], { mode: 'day', endDate: '2026-12-24', tzOffset: 0 })
  assert.equal(utcDay.totals.totalTokens, 60)
  assert.equal(utcDay.totals.requests, 1)
  assert.equal(utcDay.series[4].tokens, 60)
})

test('summarizeRange empty windows return zero totals and a zero-filled chart series', () => {
  const empty = summarizeRange(rangeFixture(), [], { mode: 'day', endDate: '2026-12-30', tzOffset: -480 })
  assert.equal(empty.totals.totalTokens, 0)
  assert.equal(empty.totals.sessionCount, 0)
  assert.equal(empty.series.length, 24)
  assert.equal(empty.series.reduce((sum, point) => sum + point.tokens, 0), 0)
  assert.equal(empty.period.endDate, '2026-12-30')

  const emptyAll = summarizeRange([], [], { mode: 'all' })
  assert.equal(emptyAll.totals.totalTokens, 0)
  assert.deepEqual(emptyAll.series, [])
  assert.equal(emptyAll.period.startDate, null)
})

test('summarizeRange applies DST-correct local hours and boundaries', () => {
  const earlyJuly = sampleAt('2026-07-01T04:30:00.000Z', 'p/m', bucket(100)) // Jul 1 00:30 EDT
  const lateJune = sampleAt('2026-07-01T03:30:00.000Z', 'p/m', bucket(50)) // Jun 30 23:30 EDT
  const sessions = [{ id: 's1', samples: [earlyJuly, lateJune], models: [], lastActiveAt: earlyJuly.time }]
  const summary = summarizeRange(sessions, [], {
    mode: 'day', endDate: '2026-07-01', tzOffset: 300, timeZone: 'America/New_York',
  })
  assert.equal(summary.totals.totalTokens, 100)
  assert.equal(summary.series[0].tokens, 100)
  assert.equal(summary.series[23].tokens, 0)
})

test('samples without a usable timestamp still count in all-time totals but are excluded from timed views', () => {
  const unknown = { time: 0, key: 'p/m', provider: 'p', model: 'm', buckets: bucket(50), countsRequest: true }
  const known = sampleAt('2026-12-24T04:15:00.000Z', 'p/m', bucket(100))
  const sessions = [{ id: 's1', samples: [unknown, known], models: [], lastActiveAt: known.time }]

  const all = summarizeRange(sessions, [], { mode: 'all', tzOffset: -480 })
  assert.equal(all.totals.totalTokens, 150)
  assert.equal(all.totals.requests, 2)
  assert.equal(all.period.startDate, '2026-12-24')
  assert.equal(all.period.endDate, '2026-12-24')
  assert.deepEqual(all.series.map(point => [point.key, point.tokens]), [['2026-12-24', 100]])

  const day = summarizeRange(sessions, [], { mode: 'day', endDate: '2026-12-24', tzOffset: -480 })
  assert.equal(day.totals.totalTokens, 100)
  assert.equal(day.totals.requests, 1)
})

test('pricingModels stays decoupled from the selected time range', () => {
  const empty = summarizeRange(rangeFixture(), [], { mode: 'day', endDate: '2026-12-30', tzOffset: -480 })
  assert.equal(empty.models.length, 0)
  assert.deepEqual(empty.pricingModels.map(model => model.key).sort(), ['p/m', 'q/n'])
  const oneDay = summarizeRange(rangeFixture(), [], { mode: 'day', endDate: '2026-12-24', tzOffset: -480 })
  assert.deepEqual(oneDay.pricingModels.map(model => model.key).sort(), ['p/m', 'q/n'])
  assert.deepEqual(oneDay.models.map(model => model.key), ['p/m', 'q/n'])
})

test('session detail derives turns, steps, tool calls, throughput, and context pressure', () => {
  const record = { header: { id: 's-detail', createdAt: 900, cwd: 'E:\\w\\alpha' } }
  const events = [
    { type: 'turn/start', seq: 0, time: 1000, data: { turn: 1 } },
    { type: 'step/start', seq: 1, time: 1100, data: { turn: 1, step: 1 } },
    { type: 'tool/call', seq: 2, time: 1200, data: { turn: 1, step: 1, callId: 'c1', name: 'read', arguments: '{}' } },
    { type: 'request/context', seq: 3, time: 1250, data: { provider: 'p', model: 'm', contextWindow: 64000 } },
    {
      type: 'assistant/message',
      seq: 4,
      time: 2000,
      data: {
        turn: 1,
        step: 1,
        usage: { inputTokens: 300, cacheReadTokens: 700, cacheWriteTokens: 100, outputTokens: 40 },
        stream: [
          { type: 'chunk', time: 1200, chunk: { type: 'text-delta', text: 'a' } },
          { type: 'chunk', time: 1700, chunk: { type: 'text-delta', text: 'b' } },
        ],
        message: { source: { provider: 'p', model: 'm' } },
      },
    },
    { type: 'turn/start', seq: 5, time: 3000, data: { turn: 2 } },
    { type: 'step/start', seq: 6, time: 3100, data: { turn: 2, step: 1 } },
    { type: 'step/start', seq: 7, time: 3200, data: { turn: 2, step: 2 } },
  ]
  const result = buildSessionResult(record, events, 0)
  const summary = summarizeRange([result], [], { mode: 'all' })
  const detail = summary.sessions[0].detail
  assert.equal(detail.turns, 2)
  assert.equal(detail.steps, 3)
  assert.equal(detail.toolCalls, 1)
  assert.equal(detail.outputTokensPerSec, 80)
  assert.equal(detail.streamMs, 500)
  assert.equal(detail.contextTokens, 1100)
  assert.equal(detail.contextWindow, 64000)
  assert.equal(detail.peakContextTokens, 1100)
})

test('session detail respects the range and ignores inherited fork activity', () => {
  const record = { header: { id: 's-range', createdAt: 1000 } }
  const at = iso => Date.parse(iso)
  const usageOnDayOne = { inputTokens: 100, cacheReadTokens: 200, outputTokens: 30 }
  const events = [
    { type: 'turn/start', seq: 0, time: 1000, data: { turn: 1 } },
    { type: 'step/start', seq: 1, time: 1100, data: { turn: 1, step: 1 } },
    { type: 'request/context', seq: 2, time: 1200, data: { contextWindow: 128000 } },
    { type: 'turn/start', seq: 3, time: at('2026-12-23T10:00:00Z'), data: { turn: 2 } },
    { type: 'step/start', seq: 4, time: at('2026-12-23T10:01:00Z'), data: { turn: 2, step: 1 } },
    { type: 'tool/call', seq: 5, time: at('2026-12-23T10:01:30Z'), data: { turn: 2, step: 1 } },
    {
      type: 'assistant/message',
      seq: 6,
      time: at('2026-12-23T10:02:00Z'),
      data: {
        turn: 2,
        step: 1,
        usage: usageOnDayOne,
        stream: [
          { type: 'chunk', time: at('2026-12-23T10:01:50Z'), chunk: {} },
          { type: 'chunk', time: at('2026-12-23T10:02:00Z'), chunk: {} },
        ],
        message: { source: { provider: 'p', model: 'm' } },
      },
    },
    { type: 'turn/start', seq: 7, time: at('2026-12-24T10:00:00Z'), data: { turn: 3 } },
    { type: 'step/start', seq: 8, time: at('2026-12-24T10:01:00Z'), data: { turn: 3, step: 1 } },
    { type: 'request/context', seq: 9, time: at('2026-12-24T10:01:10Z'), data: { contextWindow: 64000 } },
    {
      type: 'assistant/message',
      seq: 10,
      time: at('2026-12-24T10:02:00Z'),
      data: {
        turn: 3,
        step: 1,
        usage: { inputTokens: 500, outputTokens: 50 },
        stream: [
          { type: 'chunk', time: at('2026-12-24T10:01:20Z'), chunk: {} },
          { type: 'chunk', time: at('2026-12-24T10:01:30Z'), chunk: {} },
        ],
        message: { source: { provider: 'p', model: 'm' } },
      },
    },
  ]
  const result = buildSessionResult(record, events, 3)

  const all = summarizeRange([result], [], { mode: 'all' }).sessions[0].detail
  assert.equal(all.turns, 2)
  assert.equal(all.steps, 2)
  assert.equal(all.toolCalls, 1)
  assert.equal(all.outputTokensPerSec, 4)
  assert.equal(all.contextTokens, 500)
  assert.equal(all.contextWindow, 64000)
  assert.equal(all.peakContextTokens, 500)

  const dayOne = summarizeRange([result], [], { mode: 'day', endDate: '2026-12-23', tzOffset: 0, timeZone: 'UTC' }).sessions[0].detail
  assert.equal(dayOne.turns, 1)
  assert.equal(dayOne.steps, 1)
  assert.equal(dayOne.toolCalls, 1)
  assert.equal(dayOne.outputTokensPerSec, 3)
  assert.equal(dayOne.contextTokens, 300)
  assert.equal(dayOne.contextWindow, 64000)
  assert.equal(dayOne.peakContextTokens, 300)

  const dayTwo = summarizeRange([result], [], { mode: 'day', endDate: '2026-12-24', tzOffset: 0, timeZone: 'UTC' }).sessions[0].detail
  assert.equal(dayTwo.turns, 1)
  assert.equal(dayTwo.steps, 1)
  assert.equal(dayTwo.toolCalls, 0)
  assert.equal(dayTwo.outputTokensPerSec, 5)
  assert.equal(dayTwo.contextTokens, 500)
  assert.equal(dayTwo.contextWindow, 64000)
})
