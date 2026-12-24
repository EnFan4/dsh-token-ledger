/**
 * Pure token-usage aggregation for the Token ledger plugin.
 *
 * The Session log is the source of truth. This module folds provider-reported
 * usage from committed events without touching the filesystem or any service,
 * which keeps the accounting rules testable against synthetic logs.
 */

export const TOKEN_BUCKETS = Object.freeze([
  'uncachedInputTokens',
  'cacheReadTokens',
  'cacheWriteTokens',
  'outputTokens',
])

/** Coerce an untrusted count to a non-negative integer. */
export function toCount(value) {
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) return 0
  return Math.floor(value)
}

/** Empty token bucket set. */
export function emptyBuckets() {
  return {
    uncachedInputTokens: 0,
    cacheReadTokens: 0,
    cacheWriteTokens: 0,
    outputTokens: 0,
  }
}

/** Total tokens across the four disjoint provider usage buckets. */
export function totalTokensOf(buckets) {
  if (!buckets || typeof buckets !== 'object') return 0
  return TOKEN_BUCKETS.reduce((sum, key) => sum + toCount(buckets[key]), 0)
}

function isUsageLike(usage) {
  return usage !== null
    && typeof usage === 'object'
    && typeof usage.inputTokens === 'number'
    && Number.isFinite(usage.inputTokens)
    && usage.inputTokens >= 0
    && typeof usage.outputTokens === 'number'
    && Number.isFinite(usage.outputTokens)
    && usage.outputTokens >= 0
}

function usageFromStream(stream) {
  if (!Array.isArray(stream)) return undefined
  for (let index = stream.length - 1; index >= 0; index -= 1) {
    const record = stream[index]
    if (record === null || typeof record !== 'object') continue
    const chunk = record.type === 'chunk' ? record.chunk : record
    if (chunk !== null && typeof chunk === 'object' && chunk.type === 'usage' && isUsageLike(chunk.usage)) {
      return chunk.usage
    }
  }
  return undefined
}

/**
 * Provider usage carried by an assistant settlement.
 *
 * A settled assistant/message carries the final usage. Streaming attempts
 * carry usage in the latest `usage` stream chunk; retries are separated by
 * `foldUsage` through `llm/retry-started`.
 */
export function extractEventUsage(event) {
  if (!event || typeof event !== 'object') return undefined
  const data = event.data
  if (!data || typeof data !== 'object') return undefined
  if (event.type === 'assistant/message') {
    if (isUsageLike(data.usage)) return data.usage
    return usageFromStream(data.stream)
  }
  if (event.type === 'assistant/attempt') return usageFromStream(data.stream)
  return undefined
}

/** Convert one provider usage object into the four billable buckets. */
export function bucketsFromUsage(usage) {
  return {
    uncachedInputTokens: toCount(usage?.inputTokens),
    cacheReadTokens: toCount(usage?.cacheReadTokens),
    cacheWriteTokens: toCount(usage?.cacheWriteTokens),
    outputTokens: toCount(usage?.outputTokens),
  }
}

function bucketsEqual(left, right) {
  return TOKEN_BUCKETS.every(key => left[key] === right[key])
}

function addBuckets(target, source, sign = 1) {
  for (const key of TOKEN_BUCKETS) {
    target[key] = Math.max(0, target[key] + sign * source[key])
  }
}

function isRoute(value) {
  return value !== null
    && typeof value === 'object'
    && typeof value.provider === 'string'
    && value.provider.length > 0
    && typeof value.model === 'string'
    && value.model.length > 0
}

function routeFromConfig(config) {
  return isRoute(config) ? { provider: config.provider, model: config.model } : null
}

function routeKey(route) {
  return `${route.provider}/${route.model}`
}

/**
 * Fold the usage of all events at and after `inheritedEventCount`.
 *
 * The fold mirrors the durable tokenUsage projection for replacements:
 * - an assistant/attempt sample followed by an assistant/message for the same
 *   turn and step replaces the sample instead of adding to it;
 * - llm/retry-started closes that replacement slot, so a retry in the same
 *   step contributes another billed attempt;
 * - inherited fork-prefix events are never counted by the child.
 *
 * @param {readonly any[]} events complete Session event log
 * @param {number} inheritedEventCount length of the fork-inherited prefix
 */
export function foldUsage(events, inheritedEventCount = 0) {
  const suffixSamples = []
  const prefix = toCount(inheritedEventCount)
  let last = null
  let activeRoute = null
  let selectionRoute = null
  const activity = {
    turns: [],
    steps: [],
    toolCalls: [],
    contextWindows: [],
    pressures: [],
    firstAt: null,
    lastAt: null,
  }

  const makeSample = (route, buckets, time, countsRequest, meta = {}) => ({
    time: typeof time === 'number' && Number.isFinite(time) ? time : 0,
    key: routeKey(route),
    provider: route.provider,
    model: route.model,
    buckets: { ...buckets },
    countsRequest,
    turn: meta.turn ?? null,
    step: meta.step ?? null,
    durationMs: Number.isFinite(meta.durationMs) && meta.durationMs > 0 ? meta.durationMs : null,
    void: false,
  })

  const pushSample = (sample) => {
    suffixSamples.push(sample)
    return sample
  }

  const positiveDelta = (after, before) => {
    const delta = emptyBuckets()
    for (const bucketKey of TOKEN_BUCKETS) {
      delta[bucketKey] = Math.max(0, after[bucketKey] - before[bucketKey])
    }
    return delta
  }

  for (const event of Array.isArray(events) ? events : []) {
    if (!event || typeof event !== 'object') continue
    const data = event.data && typeof event.data === 'object' ? event.data : {}

    if (event.type === 'request/header') {
      const route = routeFromConfig(data.header?.config)
      if (route) activeRoute = route
      continue
    }
    if (event.type === 'model/selection') {
      const selected = routeFromConfig(data.next) ?? routeFromConfig(data.lastUsed)
      if (selected) selectionRoute = selected
      continue
    }
    if (event.type === 'llm/retry-started') {
      if (last && last.turn === data.turn && last.step === data.step) last = null
      continue
    }

    const seq = typeof event.seq === 'number' ? event.seq : null
    const own = seq === null || seq >= prefix
    const eventTime = typeof event.time === 'number' && Number.isFinite(event.time) ? event.time : 0
    if (own) {
      if (eventTime > 0) {
        if (activity.firstAt === null || eventTime < activity.firstAt) activity.firstAt = eventTime
        if (activity.lastAt === null || eventTime > activity.lastAt) activity.lastAt = eventTime
      }
      if (event.type === 'turn/start') {
        activity.turns.push({ turn: data.turn ?? null, time: eventTime })
      } else if (event.type === 'step/start') {
        activity.steps.push({ turn: data.turn ?? null, step: data.step ?? null, time: eventTime })
      } else if (event.type === 'tool/call') {
        activity.toolCalls.push({ time: eventTime })
      } else if (event.type === 'request/context') {
        const contextWindow = Number(data.contextWindow)
        if (Number.isFinite(contextWindow) && contextWindow > 0) activity.contextWindows.push({ time: eventTime, contextWindow })
      }
    }
    const usage = extractEventUsage(event)
    if (!usage) continue
    const buckets = bucketsFromUsage(usage)
    if (own) {
      activity.pressures.push({
        time: eventTime,
        tokens: buckets.uncachedInputTokens + buckets.cacheReadTokens + buckets.cacheWriteTokens,
      })
    }

    let route = null
    if (event.type === 'assistant/message') {
      const source = data.message?.source
      if (isRoute(source)) route = { provider: source.provider, model: source.model }
    }
    route ??= activeRoute ?? selectionRoute ?? { provider: 'unknown', model: 'unknown' }
    const key = routeKey(route)
    const turn = data.turn
    const step = data.step
    const sameAttempt = last && last.turn === turn && last.step === step
    const timing = streamTiming(event)
    const sampleMeta = { turn, step, durationMs: timing.durationMs }

    if (!own) {
      // Keep the replacement baseline of the inherited prefix without adding
      // its usage to this child's totals. A fork cut inside a step can then
      // settle the inherited attempt with only its own increment.
      last = { turn, step, key, buckets, inherited: true }
      continue
    }

    if (sameAttempt && last.inherited) {
      let sample = null
      let deltaMode = false
      let baseBuckets = null
      if (last.key === key) {
        deltaMode = true
        baseBuckets = last.buckets
        const delta = positiveDelta(buckets, baseBuckets)
        if (totalTokensOf(delta) > 0) {
          sample = pushSample(makeSample(route, delta, eventTime, false, sampleMeta))
        }
      } else {
        sample = pushSample(makeSample(route, buckets, eventTime, true, sampleMeta))
      }
      last = { turn, step, key, buckets, inherited: false, sample, deltaMode, baseBuckets }
      continue
    }

    if (sameAttempt) {
      if (last.key === key && bucketsEqual(last.buckets, buckets)) continue
      if (last.key === key && last.deltaMode) {
        // The inherited prefix already contains baseBuckets. Every later own
        // update of this attempt contributes only growth beyond that baseline.
        const delta = positiveDelta(buckets, last.baseBuckets)
        if (last.sample) {
          if (totalTokensOf(delta) > 0) {
            last.sample.buckets = { ...delta }
            last.sample.time = eventTime
            last.sample.durationMs = sampleMeta.durationMs
          } else {
            last.sample.void = true
            last.sample = null
          }
        } else if (totalTokensOf(delta) > 0) {
          last.sample = pushSample(makeSample(route, delta, eventTime, false, sampleMeta))
        }
        last.buckets = buckets
        continue
      }
      if (last.key === key) {
        if (last.sample) {
          last.sample.buckets = { ...buckets }
          last.sample.time = eventTime
          last.sample.durationMs = sampleMeta.durationMs
        } else {
          last.sample = pushSample(makeSample(route, buckets, eventTime, true, sampleMeta))
        }
        last.buckets = buckets
        continue
      }
      if (last.sample) last.sample.void = true
      const sample = pushSample(makeSample(route, buckets, eventTime, true, sampleMeta))
      last = { turn, step, key, buckets, inherited: false, sample, deltaMode: false, baseBuckets: null }
      continue
    }

    const sample = pushSample(makeSample(route, buckets, eventTime, true, sampleMeta))
    last = { turn, step, key, buckets, inherited: false, sample, deltaMode: false, baseBuckets: null }
  }

  const samples = []
  const models = new Map()
  const totals = emptyBuckets()
  let requests = 0
  for (const candidate of suffixSamples) {
    if (candidate.void) continue
    if (totalTokensOf(candidate.buckets) <= 0) continue
    samples.push({
      time: candidate.time,
      key: candidate.key,
      provider: candidate.provider,
      model: candidate.model,
      buckets: { ...candidate.buckets },
      countsRequest: candidate.countsRequest,
      turn: candidate.turn ?? null,
      step: candidate.step ?? null,
      durationMs: candidate.durationMs ?? null,
    })
    let entry = models.get(candidate.key)
    if (!entry) {
      entry = {
        key: candidate.key,
        provider: candidate.provider,
        model: candidate.model,
        ...emptyBuckets(),
        requests: 0,
      }
      models.set(candidate.key, entry)
    }
    addBuckets(entry, candidate.buckets, 1)
    if (candidate.countsRequest) {
      entry.requests += 1
      requests += 1
    }
  }
  samples.sort((left, right) => left.time - right.time)

  const list = []
  for (const entry of models.values()) {
    entry.totalTokens = totalTokensOf(entry)
    if (entry.totalTokens <= 0) continue
    list.push(entry)
    addBuckets(totals, entry, 1)
  }
  list.sort((left, right) => right.totalTokens - left.totalTokens || left.key.localeCompare(right.key))
  return {
    models: list,
    totals: { ...totals, totalTokens: totalTokensOf(totals) },
    requests,
    samples,
    activity,
  }
}

/**
 * Wall-clock span of a settled attempt's recorded stream, measured from the
 * first timed record to the last. Returns null when the log carries no timing
 * or only a single instant, so callers never invent a throughput number.
 */
function streamTiming(event) {
  const data = event && event.data && typeof event.data === 'object' ? event.data : null
  const stream = data && Array.isArray(data.stream) ? data.stream : null
  if (!stream || stream.length < 2) return { durationMs: null }
  let first = null
  let last = null
  for (const record of stream) {
    if (!record || typeof record !== 'object') continue
    const time = typeof record.time === 'number' && Number.isFinite(record.time) ? record.time : null
    if (time === null) continue
    if (first === null || time < first) first = time
    if (last === null || time > last) last = time
  }
  if (first === null || last === null || last <= first) return { durationMs: null }
  return { durationMs: last - first }
}

/** Basename of a recorded working directory, tolerant of both separators. */
export function workspaceName(cwd) {
  if (typeof cwd !== 'string') return null
  const trimmed = cwd.trim().replace(/[\\/]+$/, '')
  if (!trimmed) return null
  const parts = trimmed.split(/[\\/]/).filter(Boolean)
  return parts.length > 0 ? parts[parts.length - 1] : null
}

/**
 * Build one session's contribution from its raw event log.
 *
 * @param {{ header?: any }} record Session list record (header is enough)
 * @param {readonly any[]} events complete session event log
 * @param {number} inheritedEventCount fork-inherited prefix length
 * @param {{ live?: boolean, persisted?: boolean }} meta availability flags
 */
export function buildSessionResult(record, events, inheritedEventCount = 0, meta = {}) {
  const header = record?.header && typeof record.header === 'object' ? record.header : {}
  const list = Array.isArray(events) ? events : []
  let title = null
  let lastActiveAt = typeof header.createdAt === 'number' && Number.isFinite(header.createdAt)
    ? header.createdAt
    : null

  for (const event of list) {
    if (!event || typeof event !== 'object') continue
    if (typeof event.time === 'number' && Number.isFinite(event.time)
      && (lastActiveAt === null || event.time > lastActiveAt)) {
      lastActiveAt = event.time
    }
    if (event.type === 'session/title' && typeof event.data?.title === 'string') {
      const nextTitle = event.data.title.trim()
      if (nextTitle) title = nextTitle
    }
  }

  const folded = foldUsage(list, inheritedEventCount)
  return {
    id: typeof header.id === 'string' ? header.id : null,
    title,
    cwd: typeof header.cwd === 'string' ? header.cwd : null,
    workspace: workspaceName(header.cwd),
    createdAt: typeof header.createdAt === 'number' && Number.isFinite(header.createdAt) ? header.createdAt : null,
    lastActiveAt,
    origin: typeof header.origin === 'string' ? header.origin : null,
    parentSession: typeof header.parentSession === 'string' ? header.parentSession : null,
    live: meta.live === true,
    persisted: meta.persisted === true,
    requests: folded.requests,
    totals: folded.totals,
    models: folded.models,
    samples: folded.samples,
    activity: folded.activity,
  }
}

/**
 * Merge per-session contributions into the corpus-wide response payload.
 *
 * @param {readonly any[]} sessions session contributions
 * @param {readonly any[]} skipped sessions that could not be read
 * @param {number} generatedAt epoch milliseconds
 */
export function summarizeSessions(sessions, skipped = [], generatedAt = Date.now()) {
  const modelMap = new Map()
  const totals = emptyBuckets()
  let requests = 0
  const cleanSessions = []

  for (const session of Array.isArray(sessions) ? sessions : []) {
    if (!session || typeof session !== 'object') continue
    cleanSessions.push(session)
    addBuckets(totals, session.totals, 1)
    requests += toCount(session.requests)
    for (const model of Array.isArray(session.models) ? session.models : []) {
      if (!model || typeof model.key !== 'string') continue
      let merged = modelMap.get(model.key)
      if (!merged) {
        merged = {
          key: model.key,
          provider: model.provider,
          model: model.model,
          ...emptyBuckets(),
          requests: 0,
        }
        modelMap.set(model.key, merged)
      }
      addBuckets(merged, model, 1)
      merged.requests += toCount(model.requests)
    }
  }

  const models = []
  for (const merged of modelMap.values()) {
    merged.totalTokens = totalTokensOf(merged)
    if (merged.totalTokens > 0) models.push(merged)
  }
  models.sort((left, right) => right.totalTokens - left.totalTokens || left.key.localeCompare(right.key))

  cleanSessions.sort((left, right) => {
    const byTokens = totalTokensOf(right.totals) - totalTokensOf(left.totals)
    if (byTokens !== 0) return byTokens
    return (right.lastActiveAt ?? 0) - (left.lastActiveAt ?? 0)
  })

  return {
    generatedAt,
    totals: {
      ...totals,
      totalTokens: totalTokensOf(totals),
      requests,
      sessionCount: cleanSessions.length,
      activeSessionCount: cleanSessions.filter(session => toCount(session.requests) > 0).length,
      modelCount: models.length,
    },
    models,
    sessions: cleanSessions,
    skipped: Array.isArray(skipped) ? skipped : [],
  }
}

const RANGE_DAYS = Object.freeze({ day: 1, '7d': 7, '30d': 30 })

function pad2(value) {
  return String(value).padStart(2, '0')
}

function parseDateString(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null
  const [year, month, day] = value.split('-').map(Number)
  const date = new Date(Date.UTC(year, month - 1, day))
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) return null
  return { year, month, day }
}

/** Format an epoch timestamp as YYYY-MM-DD in the viewer's fixed UTC offset. */
export function localDateString(ms, tzOffset = 0) {
  const shifted = new Date(ms - tzOffset * 60000)
  return `${shifted.getUTCFullYear()}-${pad2(shifted.getUTCMonth() + 1)}-${pad2(shifted.getUTCDate())}`
}

/** Shift a YYYY-MM-DD calendar date by whole days without timezone drift. */
export function addDaysToDate(dateString, delta) {
  const parts = parseDateString(dateString)
  if (!parts) return dateString
  const date = new Date(Date.UTC(parts.year, parts.month - 1, parts.day + delta))
  return `${date.getUTCFullYear()}-${pad2(date.getUTCMonth() + 1)}-${pad2(date.getUTCDate())}`
}

/** Convert local midnight of a YYYY-MM-DD date to an epoch millisecond boundary. */
export function localDateToUtcMs(dateString, tzOffset = 0) {
  const parts = parseDateString(dateString)
  if (!parts) return Number.NaN
  return Date.UTC(parts.year, parts.month - 1, parts.day) + tzOffset * 60000
}

function normalizeTzOffset(value) {
  const number = Number(value)
  if (!Number.isFinite(number)) return 0
  return Math.max(-840, Math.min(840, Math.trunc(number)))
}

function normalizeTimeZone(value) {
  if (typeof value !== 'string') return null
  const trimmed = value.trim()
  if (!trimmed || trimmed.length > 80) return null
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: trimmed }).format(0)
    return trimmed
  } catch {
    return null
  }
}

/**
 * Build a reusable timezone context. A valid IANA zone uses Intl so every
 * date gets its own offset (DST-aware); otherwise we fall back to the fixed
 * JS getTimezoneOffset() value supplied by the client.
 */
function makeZone(timeZone, tzOffset) {
  const tz = normalizeTzOffset(tzOffset)
  const zone = normalizeTimeZone(timeZone)
  let formatter = null
  if (zone) {
    try {
      formatter = new Intl.DateTimeFormat('en-US', {
        timeZone: zone,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hourCycle: 'h23',
      })
    } catch {
      formatter = null
    }
  }
  return { zone: formatter ? zone : null, formatter, tzOffset: tz }
}

function zoneParts(ms, zone) {
  if (!zone.formatter) return null
  const parts = {}
  for (const part of zone.formatter.formatToParts(new Date(ms))) {
    if (part.type !== 'literal') parts[part.type] = Number(part.value)
  }
  return parts
}

function zonedDateString(ms, zone) {
  const parts = zoneParts(ms, zone)
  if (!parts || !Number.isFinite(parts.year)) return localDateString(ms, zone.tzOffset)
  return `${parts.year}-${pad2(parts.month)}-${pad2(parts.day)}`
}

function zonedHour(ms, zone) {
  const parts = zoneParts(ms, zone)
  if (!parts || !Number.isFinite(parts.hour)) return new Date(ms - zone.tzOffset * 60000).getUTCHours()
  return parts.hour
}

/** Convert a wall-clock date/time in the zone to a UTC epoch millisecond value. */
function wallToUtcMs(dateString, hour, minute, zone) {
  const parts = parseDateString(dateString)
  if (!parts) return Number.NaN
  const wall = Date.UTC(parts.year, parts.month - 1, parts.day, hour, minute, 0)
  if (!zone.formatter) return wall + zone.tzOffset * 60000
  let guess = wall + zone.tzOffset * 60000
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const local = zoneParts(guess, zone)
    if (!local || !Number.isFinite(local.year)) break
    const localWall = Date.UTC(local.year, local.month - 1, local.day, local.hour, local.minute, local.second)
    const offsetMs = localWall - Math.floor(guess / 1000) * 1000
    const next = wall - offsetMs
    if (next === guess) break
    guess = next
  }
  return guess
}

/**
 * Resolve the requested viewing window. `day`, `7d`, and `30d` treat endDate
 * as the inclusive last day in the viewer's timezone; `all` has no bounds.
 */
export function buildPeriod({ mode = 'all', endDate, tzOffset = 0, timeZone, now = Date.now() } = {}) {
  const zone = makeZone(timeZone, tzOffset)
  const tz = zone.tzOffset
  const normalizedMode = mode === 'all' || Object.hasOwn(RANGE_DAYS, mode) ? mode : 'all'
  if (normalizedMode === 'all') {
    return { mode: 'all', startDate: null, endDate: null, startMs: null, endMs: null, tzOffset: tz, timeZone: zone.zone, seriesKind: 'day' }
  }
  const parts = parseDateString(endDate)
  const resolvedEnd = parts
    ? endDate
    : zonedDateString(Number.isFinite(now) ? now : Date.now(), zone)
  const days = RANGE_DAYS[normalizedMode]
  const startDate = addDaysToDate(resolvedEnd, -(days - 1))
  return {
    mode: normalizedMode,
    startDate,
    endDate: resolvedEnd,
    startMs: wallToUtcMs(startDate, 0, 0, zone),
    endMs: wallToUtcMs(addDaysToDate(resolvedEnd, 1), 0, 0, zone),
    tzOffset: tz,
    timeZone: zone.zone,
    seriesKind: normalizedMode === 'day' ? 'hour' : 'day',
  }
}

function finalizeModels(map) {
  const list = []
  for (const entry of map.values()) {
    entry.totalTokens = totalTokensOf(entry)
    if (entry.totalTokens > 0) list.push(entry)
  }
  list.sort((left, right) => right.totalTokens - left.totalTokens || left.key.localeCompare(right.key))
  return list
}

/**
 * Filter per-session usage samples to one calendar window and build the
 * dashboard payload: totals, per-model and per-session rows, and a chart
 * series. Time attribution uses the client's timezone offset so the same log
 * can be viewed from any timezone.
 */
function withinRange(time, mode, startMs, endMs) {
  if (mode === 'all') return true
  if (typeof time !== 'number' || !Number.isFinite(time) || time <= 0) return false
  if (startMs !== null && time < startMs) return false
  if (endMs !== null && time >= endMs) return false
  return true
}

/**
 * Per-session monitoring facts for the active window.
 *
 * Turn and step counts come from the session's own lifecycle events
 * (`turn/start`, `step/start`, `tool/call`) and fall back to distinct
 * identifiers on settled samples for logs that predate those events.
 * Generation speed is only reported when at least one settled attempt carries
 * timed stream records; context occupancy uses the newest provider-reported
 * prompt-side usage (uncached + cache read + cache write) against the newest
 * advertised context window.
 */
function buildSessionDetail(session, included, mode, startMs, endMs) {
  const activity = session.activity && typeof session.activity === 'object' ? session.activity : {}
  const pick = list => (Array.isArray(list) ? list : []).filter(entry => entry && withinRange(entry.time, mode, startMs, endMs))
  const turns = pick(activity.turns)
  const steps = pick(activity.steps)
  const toolCalls = pick(activity.toolCalls)
  const windows = pick(activity.contextWindows)
  const pressures = pick(activity.pressures).filter(entry => typeof entry.tokens === 'number' && Number.isFinite(entry.tokens) && entry.tokens >= 0)

  const turnIds = new Set()
  for (const entry of turns) {
    if (entry.turn !== null && entry.turn !== undefined) turnIds.add(String(entry.turn))
  }
  if (turnIds.size === 0) {
    for (const { sample } of included) {
      if (sample.turn !== null && sample.turn !== undefined) turnIds.add(String(sample.turn))
    }
  }
  const stepIds = new Set()
  for (const entry of steps) {
    if (entry.turn !== null && entry.turn !== undefined && entry.step !== null && entry.step !== undefined) {
      stepIds.add(String(entry.turn) + ':' + String(entry.step))
    }
  }
  if (stepIds.size === 0) {
    for (const { sample } of included) {
      if (sample.turn !== null && sample.turn !== undefined && sample.step !== null && sample.step !== undefined) {
        stepIds.add(String(sample.turn) + ':' + String(sample.step))
      }
    }
  }

  let measuredOutput = 0
  let measuredMs = 0
  for (const { sample } of included) {
    const ms = Number(sample.durationMs)
    if (Number.isFinite(ms) && ms > 0) {
      measuredMs += ms
      measuredOutput += toCount(sample.buckets.outputTokens)
    }
  }
  const outputTokensPerSec = measuredMs > 0 && measuredOutput > 0
    ? Math.round(measuredOutput / (measuredMs / 1000) * 10) / 10
    : null

  let latestPressure = null
  let peakContextTokens = null
  for (const entry of pressures) {
    const tokens = toCount(entry.tokens)
    if (peakContextTokens === null || tokens > peakContextTokens) peakContextTokens = tokens
    if (latestPressure === null || (entry.time || 0) >= (latestPressure.time || 0)) latestPressure = entry
  }

  let contextWindow = null
  for (const entry of windows) {
    if (entry.contextWindow > 0) contextWindow = entry.contextWindow
  }
  if (contextWindow === null) {
    // Capacity is a model property, so fall back to the newest recorded window
    // even when the request/context event itself fell outside this range.
    for (const entry of Array.isArray(activity.contextWindows) ? activity.contextWindows : []) {
      if (entry && Number.isFinite(entry.contextWindow) && entry.contextWindow > 0) contextWindow = entry.contextWindow
    }
  }

  return {
    turns: turnIds.size,
    steps: stepIds.size,
    toolCalls: toolCalls.length,
    outputTokensPerSec,
    streamMs: measuredMs > 0 ? measuredMs : null,
    contextTokens: latestPressure ? toCount(latestPressure.tokens) : null,
    contextWindow,
    peakContextTokens,
  }
}

export function summarizeRange(sessions, skipped = [], options = {}) {
  const now = Number.isFinite(options.now) ? options.now : Date.now()
  const period = buildPeriod({ ...options, now })
  const { mode, startMs, endMs, tzOffset } = period
  const zone = makeZone(period.timeZone, tzOffset)
  const modelMap = new Map()
  const pricingModelMap = new Map()
  const totals = emptyBuckets()
  const cleanSessions = []
  const dailyMap = new Map()
  const hourlyTokens = new Array(24).fill(0)
  const hourlyRequests = new Array(24).fill(0)
  let requests = 0
  let minDay = null
  let maxDay = null

  const addPricingModel = (key, provider, model) => {
    if (typeof key !== 'string' || !key) return
    if (!pricingModelMap.has(key)) {
      pricingModelMap.set(key, { key, provider: provider ?? 'unknown', model: model ?? 'unknown', ...emptyBuckets(), requests: 0 })
    }
  }

  for (const session of Array.isArray(sessions) ? sessions : []) {
    if (!session || typeof session !== 'object') continue
    for (const sample of Array.isArray(session.samples) ? session.samples : []) {
      if (sample && typeof sample.key === 'string') addPricingModel(sample.key, sample.provider, sample.model)
    }
    if ((!Array.isArray(session.samples) || session.samples.length === 0) && Array.isArray(session.models)) {
      for (const model of session.models) {
        if (model && typeof model.key === 'string') addPricingModel(model.key, model.provider, model.model)
      }
    }
    const included = []
    for (const sample of Array.isArray(session.samples) ? session.samples : []) {
      if (!sample || typeof sample !== 'object') continue
      if (!sample.buckets || totalTokensOf(sample.buckets) <= 0) continue
      const hasTime = typeof sample.time === 'number' && Number.isFinite(sample.time) && sample.time > 0
      const time = hasTime ? sample.time : 0
      if (mode !== 'all') {
        if (!hasTime) continue
        if (startMs !== null && time < startMs) continue
        if (endMs !== null && time >= endMs) continue
      }
      included.push({ sample, time, hasTime })
    }
    if (included.length === 0) continue

    const sessionModelMap = new Map()
    const sessionTotals = emptyBuckets()
    let sessionRequests = 0
    let sessionLastActiveAt = null
    for (const { sample, time, hasTime } of included) {
      const weight = sample.countsRequest === false ? 0 : 1
      const provider = sample.provider ?? 'unknown'
      const model = sample.model ?? 'unknown'
      let globalEntry = modelMap.get(sample.key)
      if (!globalEntry) {
        globalEntry = { key: sample.key, provider, model, ...emptyBuckets(), requests: 0 }
        modelMap.set(sample.key, globalEntry)
      }
      addBuckets(globalEntry, sample.buckets, 1)
      globalEntry.requests += weight

      let sessionEntry = sessionModelMap.get(sample.key)
      if (!sessionEntry) {
        sessionEntry = { key: sample.key, provider, model, ...emptyBuckets(), requests: 0 }
        sessionModelMap.set(sample.key, sessionEntry)
      }
      addBuckets(sessionEntry, sample.buckets, 1)
      sessionEntry.requests += weight

      addBuckets(sessionTotals, sample.buckets, 1)
      sessionRequests += weight
      if (hasTime && (sessionLastActiveAt === null || time > sessionLastActiveAt)) sessionLastActiveAt = time

      if (hasTime) {
        const dateKey = zonedDateString(time, zone)
        let day = dailyMap.get(dateKey)
        if (!day) {
          day = { tokens: 0, requests: 0 }
          dailyMap.set(dateKey, day)
        }
        const tokens = totalTokensOf(sample.buckets)
        day.tokens += tokens
        day.requests += weight
        if (mode === 'day') {
          const hour = zonedHour(time, zone)
          if (hour >= 0 && hour < 24) {
            hourlyTokens[hour] += tokens
            hourlyRequests[hour] += weight
          }
        }
        if (minDay === null || dateKey < minDay) minDay = dateKey
        if (maxDay === null || dateKey > maxDay) maxDay = dateKey
      }
    }

    addBuckets(totals, sessionTotals, 1)
    requests += sessionRequests
    cleanSessions.push({
      id: typeof session.id === 'string' ? session.id : null,
      title: typeof session.title === 'string' ? session.title : null,
      cwd: typeof session.cwd === 'string' ? session.cwd : null,
      workspace: typeof session.workspace === 'string' ? session.workspace : null,
      createdAt: typeof session.createdAt === 'number' ? session.createdAt : null,
      lastActiveAt: typeof session.lastActiveAt === 'number' ? session.lastActiveAt : sessionLastActiveAt,
      origin: typeof session.origin === 'string' ? session.origin : null,
      parentSession: typeof session.parentSession === 'string' ? session.parentSession : null,
      live: session.live === true,
      persisted: session.persisted === true,
      requests: sessionRequests,
      totals: { ...sessionTotals, totalTokens: totalTokensOf(sessionTotals) },
      models: finalizeModels(sessionModelMap),
      detail: buildSessionDetail(session, included, mode, startMs, endMs),
    })
  }

  const models = finalizeModels(modelMap)
  let actualStart = period.startDate
  let actualEnd = period.endDate
  const series = []
  if (mode === 'day') {
    for (let hour = 0; hour < 24; hour += 1) {
      series.push({
        key: String(hour),
        label: `${pad2(hour)}:00`,
        tokens: hourlyTokens[hour],
        requests: hourlyRequests[hour],
      })
    }
  } else {
    if (mode === 'all') {
      actualStart = minDay
      actualEnd = maxDay
    }
    if (actualStart && actualEnd) {
      const spanDays = Math.round((Date.parse(actualEnd + 'T00:00:00Z') - Date.parse(actualStart + 'T00:00:00Z')) / 86400000)
      if (mode === 'all' && spanDays > 366) {
        // Very long histories: plot only days with usage instead of emitting
        // thousands of zero-valued points (and thousands of SVG hit areas).
        for (const key of [...dailyMap.keys()].sort()) {
          const day = dailyMap.get(key)
          series.push({ key, label: key.slice(5), tokens: day.tokens, requests: day.requests })
        }
      } else {
        let cursor = actualStart
        let guard = 0
        while (cursor <= actualEnd && guard < 100000) {
          const day = dailyMap.get(cursor) || { tokens: 0, requests: 0 }
          series.push({ key: cursor, label: cursor.slice(5), tokens: day.tokens, requests: day.requests })
          cursor = addDaysToDate(cursor, 1)
          guard += 1
        }
      }
    }
  }
  period.startDate = actualStart ?? null
  period.endDate = actualEnd ?? null

  cleanSessions.sort((left, right) => {
    const byTokens = totalTokensOf(right.totals) - totalTokensOf(left.totals)
    if (byTokens !== 0) return byTokens
    return (right.lastActiveAt ?? 0) - (left.lastActiveAt ?? 0)
  })

  return {
    generatedAt: now,
    period,
    series,
    totals: {
      ...totals,
      totalTokens: totalTokensOf(totals),
      requests,
      sessionCount: cleanSessions.length,
      activeSessionCount: cleanSessions.length,
      modelCount: models.length,
    },
    models,
    pricingModels: [...pricingModelMap.values()].sort((left, right) => left.key.localeCompare(right.key)),
    sessions: cleanSessions,
    skipped: Array.isArray(skipped) ? skipped : [],
  }
}
