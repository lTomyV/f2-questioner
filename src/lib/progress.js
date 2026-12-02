import { EXAM_BLOCKS, TOPIC_BY_ID, UNIT_BY_ID } from '../data/examScope.js'
import { createDefaultConfig, getQuestionTopicIds, getQuestionUnitIds, getSessionKey, normalizeConfig } from './questions.js'

export const PROGRESS_SCHEMA_VERSION = 2

function clone(value) {
  return structuredClone(value)
}

function nowIso(now) {
  return typeof now === 'string' ? now : new Date(now ?? Date.now()).toISOString()
}

function emptyProgress(config) {
  return {
    schemaVersion: PROGRESS_SCHEMA_VERSION,
    lastConfig: normalizeConfig(config),
    sessions: {},
    history: {},
  }
}

export function createInitialProgress(config = createDefaultConfig(EXAM_BLOCKS)) {
  return emptyProgress(config)
}

function buildPendingQuestionIds(queue, answers) {
  return queue.filter((id) => !answers[id])
}

function firstUnansweredId(queue, answers) {
  return queue.find((id) => !answers[id]) ?? null
}

export function createSession(config, queue, now = new Date().toISOString()) {
  const normalized = normalizeConfig(config)
  const q = Array.isArray(queue) ? [...queue] : []
  const key = getSessionKey(normalized)
  const timestamp = nowIso(now)
  return {
    key,
    mode: normalized.mode,
    config: normalized,
    queue: q,
    currentIndex: 0,
    currentQuestionId: q[0] ?? null,
    selectedOptionId: null,
    isVerified: false,
    seenQuestionIds: q[0] ? [q[0]] : [],
    pendingQuestionIds: [...q],
    answers: {},
    createdAt: timestamp,
    updatedAt: timestamp,
    completedAt: q.length === 0 ? timestamp : null,
  }
}

export function ensureSession(progress, config, queue, now = new Date().toISOString()) {
  const base = progress && typeof progress === 'object' ? clone(progress) : createInitialProgress(config)
  const normalized = normalizeConfig(config)
  const key = getSessionKey(normalized)
  base.schemaVersion = PROGRESS_SCHEMA_VERSION
  base.lastConfig = normalized
  base.sessions = base.sessions && typeof base.sessions === 'object' ? base.sessions : {}
  base.history = base.history && typeof base.history === 'object' ? base.history : {}
  if (!base.sessions[key]) {
    base.sessions[key] = createSession(normalized, queue, now)
  } else {
    const session = base.sessions[key]
    session.config = normalized
    session.mode = normalized.mode
    session.key = key
    // if queue provided and session queue is empty or mismatched in a broken way, keep existing; normal flow sets queue at creation
    if ((!Array.isArray(session.queue) || session.queue.length === 0) && Array.isArray(queue) && queue.length > 0) {
      base.sessions[key] = createSession(normalized, queue, now)
    }
  }
  return base
}

function updateSession(progress, key, updater, now) {
  const base = clone(progress)
  const session = base.sessions?.[key]
  if (!session) return base
  const nextSession = updater(session)
  nextSession.updatedAt = nowIso(now)
  base.sessions[key] = nextSession
  return base
}

export function selectSessionOption(progress, key, optionId) {
  return updateSession(progress, key, (session) => {
    if (session.isVerified) return session
    if (session.currentQuestionId && session.answers?.[session.currentQuestionId]) return session
    return { ...session, selectedOptionId: optionId }
  }, Date.now())
}

export function recordSessionAnswer(progress, key, question, optionId, now = new Date().toISOString()) {
  const base = clone(progress)
  const session = base.sessions?.[key]
  if (!session || !question?.id) return base
  if (session.currentQuestionId !== question.id) return base
  if (session.answers?.[question.id]) return base
  if (typeof optionId !== 'string') return base

  const timestamp = nowIso(now)
  const isCorrect = optionId === question.correctOptionId
  const answer = {
    attempts: (session.answers?.[question.id]?.attempts ?? 0) + 1,
    selectedOptionId: optionId,
    isCorrect,
    firstAnsweredAt: session.answers?.[question.id]?.firstAnsweredAt ?? timestamp,
    lastAnsweredAt: timestamp,
  }

  session.answers = { ...(session.answers || {}), [question.id]: answer }
  session.selectedOptionId = optionId
  session.isVerified = true
  session.seenQuestionIds = Array.from(new Set([...(session.seenQuestionIds || []), question.id]))
  session.pendingQuestionIds = buildPendingQuestionIds(session.queue || [], session.answers)
  session.updatedAt = timestamp

  base.history = base.history && typeof base.history === 'object' ? base.history : {}
  const prev = base.history[question.id] || { attempts: [], lastResult: null }
  const attempt = {
    selectedOptionId: optionId,
    isCorrect,
    at: timestamp,
    sessionKey: key,
  }
  base.history[question.id] = {
    attempts: [...(prev.attempts || []), attempt],
    lastResult: attempt,
  }

  base.sessions[key] = session
  return base
}

export function advanceSession(progress, key, questionsById = new Map(), now = new Date().toISOString()) {
  return updateSession(progress, key, (session) => {
    const queue = Array.isArray(session.queue) ? session.queue : []
    const answers = session.answers || {}
    const nextId = firstUnansweredId(queue, answers)
    const completed = nextId === null
    const currentIndex = nextId ? queue.indexOf(nextId) : queue.length
    const nextSeen = nextId ? Array.from(new Set([...(session.seenQuestionIds || []), nextId])) : (session.seenQuestionIds || [])
    // questionsById used for potential future sanitation; keep param for interface
    void questionsById
    return {
      ...session,
      currentIndex: currentIndex >= 0 ? currentIndex : 0,
      currentQuestionId: nextId,
      selectedOptionId: null,
      isVerified: false,
      seenQuestionIds: nextSeen,
      pendingQuestionIds: buildPendingQuestionIds(queue, answers),
      completedAt: completed ? (session.completedAt ?? nowIso(now)) : null,
    }
  }, now)
}

export function restartSession(progress, key, queue, now = new Date().toISOString()) {
  return updateSession(progress, key, (session) => {
    const q = Array.isArray(queue) ? [...queue] : [...(session.queue || [])]
    const timestamp = nowIso(now)
    return {
      ...session,
      queue: q,
      currentIndex: 0,
      currentQuestionId: q[0] ?? null,
      selectedOptionId: null,
      isVerified: false,
      seenQuestionIds: q[0] ? [q[0]] : [],
      pendingQuestionIds: [...q],
      answers: {},
      createdAt: session.createdAt ?? timestamp,
      updatedAt: timestamp,
      completedAt: q.length === 0 ? timestamp : null,
    }
  }, now)
}

export function resetAllProgress(progress, config = progress?.lastConfig) {
  const base = createInitialProgress(config)
  return base
}

export function getLatestResult(progress, questionId) {
  return progress?.history?.[questionId]?.lastResult ?? null
}

export function sanitizeProgress(raw, questions, fallbackConfig = createDefaultConfig(EXAM_BLOCKS)) {
  const base = createInitialProgress(fallbackConfig)
  if (!raw || typeof raw !== 'object') return base

  const questionList = Array.isArray(questions) ? questions : []
  const validIds = new Set(questionList.map((q) => q.id))
  const questionsById = new Map(questionList.map((q) => [q.id, q]))

  base.lastConfig = normalizeConfig(raw.lastConfig ?? fallbackConfig)

  // sanitize history
  const rawHistory = raw.history && typeof raw.history === 'object' ? raw.history : {}
  for (const [id, entry] of Object.entries(rawHistory)) {
    if (!validIds.has(id) || !entry || typeof entry !== 'object') continue
    const attempts = Array.isArray(entry.attempts)
      ? entry.attempts.filter((a) => a && typeof a === 'object' && typeof a.isCorrect === 'boolean')
      : []
    const lastResult = entry.lastResult && typeof entry.lastResult === 'object' && typeof entry.lastResult.isCorrect === 'boolean'
      ? entry.lastResult
      : (attempts[attempts.length - 1] ?? null)
    base.history[id] = { attempts, lastResult }
  }

  // sanitize sessions
  const rawSessions = raw.sessions && typeof raw.sessions === 'object' ? raw.sessions : {}
  for (const [key, session] of Object.entries(rawSessions)) {
    if (!session || typeof session !== 'object') continue
    const config = normalizeConfig(session.config ?? base.lastConfig)
    const sessionKey = getSessionKey(config)
    const queue = Array.isArray(session.queue) ? session.queue.filter((id) => validIds.has(id)) : []
    const answers = {}
    if (session.answers && typeof session.answers === 'object') {
      for (const [id, answer] of Object.entries(session.answers)) {
        if (!validIds.has(id) || !queue.includes(id) || !answer || typeof answer !== 'object') continue
        if (typeof answer.isCorrect !== 'boolean') continue
        answers[id] = {
          attempts: Number.isFinite(answer.attempts) ? answer.attempts : 1,
          selectedOptionId: typeof answer.selectedOptionId === 'string' ? answer.selectedOptionId : null,
          isCorrect: answer.isCorrect,
          firstAnsweredAt: answer.firstAnsweredAt ?? null,
          lastAnsweredAt: answer.lastAnsweredAt ?? null,
        }
      }
    }

    const sanitizedQueue = Array.from(new Set(queue))
    if (sanitizedQueue.length === 0) {
      // drop empty broken session; it can be rebuilt on demand
      continue
    }

    const pendingQuestionIds = buildPendingQuestionIds(sanitizedQueue, answers)
    let currentQuestionId = validIds.has(session.currentQuestionId) && sanitizedQueue.includes(session.currentQuestionId)
      ? session.currentQuestionId
      : firstUnansweredId(sanitizedQueue, answers)
    let isVerified = Boolean(session.isVerified && currentQuestionId && answers[currentQuestionId])
    let selectedOptionId = typeof session.selectedOptionId === 'string' ? session.selectedOptionId : null

    if (currentQuestionId && answers[currentQuestionId]) {
      isVerified = true
      selectedOptionId = answers[currentQuestionId].selectedOptionId
    } else if (currentQuestionId) {
      // unanswered current question should not be verified
      if (isVerified) {
        isVerified = false
      }
      const q = questionsById.get(currentQuestionId)
      if (selectedOptionId && q && Array.isArray(q.options) && !q.options.some((o) => o.id === selectedOptionId)) {
        selectedOptionId = null
      }
      if (isVerified === false && !session.isVerified) {
        // keep selectedOptionId only if it belongs to question
      }
      if (!isVerified) {
        // keep selectedOptionId as-is if valid; if question unknown, clear
        if (!q) selectedOptionId = null
      }
    }

    const seenQuestionIds = Array.isArray(session.seenQuestionIds)
      ? session.seenQuestionIds.filter((id) => validIds.has(id) && sanitizedQueue.includes(id))
      : []
    if (currentQuestionId && !seenQuestionIds.includes(currentQuestionId)) seenQuestionIds.push(currentQuestionId)

    base.sessions[sessionKey] = {
      key: sessionKey,
      mode: config.mode,
      config,
      queue: sanitizedQueue,
      currentIndex: Math.max(0, sanitizedQueue.indexOf(currentQuestionId)),
      currentQuestionId,
      selectedOptionId: isVerified ? (answers[currentQuestionId]?.selectedOptionId ?? selectedOptionId) : selectedOptionId,
      isVerified,
      seenQuestionIds,
      pendingQuestionIds,
      answers,
      createdAt: typeof session.createdAt === 'string' ? session.createdAt : null,
      updatedAt: typeof session.updatedAt === 'string' ? session.updatedAt : null,
      completedAt: pendingQuestionIds.length === 0 ? (session.completedAt ?? session.updatedAt ?? null) : null,
    }
  }

  return base
}

export function getGlobalStats(progress, questions) {
  const questionList = Array.isArray(questions) ? questions : []
  const totalQuestions = questionList.length
  let answeredCount = 0
  let correctCount = 0
  let incorrectCount = 0
  for (const question of questionList) {
    const last = getLatestResult(progress, question.id)
    if (!last) continue
    answeredCount += 1
    if (last.isCorrect) correctCount += 1
    else incorrectCount += 1
  }
  return { totalQuestions, answeredCount, correctCount, incorrectCount }
}

export function getErrorQuestions(progress, questions) {
  return (Array.isArray(questions) ? questions : []).filter((question) => {
    const last = getLatestResult(progress, question.id)
    return last?.isCorrect === false
  })
}

function buildProgressByGroups(progress, questions, groups, groupKey, topicKey) {
  const questionList = Array.isArray(questions) ? questions : []
  return groups.map((group) => {
    const topics = group.topics || [group]
    const topicStats = topics.map((topic) => {
      const topicQuestions = questionList.filter((q) => getQuestionTopicIds(q).includes(topic.id))
      let answered = 0
      let correct = 0
      let incorrect = 0
      for (const q of topicQuestions) {
        const last = getLatestResult(progress, q.id)
        if (!last) continue
        answered += 1
        if (last.isCorrect) correct += 1
        else incorrect += 1
      }
      const total = topicQuestions.length
      return {
        topicId: topic.id,
        title: topic.title,
        shortTitle: topic.shortTitle ?? topic.title,
        total,
        answered,
        correct,
        incorrect,
        pending: Math.max(0, total - answered),
        percentage: total > 0 ? Math.round((answered / total) * 100) : 0,
      }
    })

    const total = topicStats.reduce((sum, t) => sum + t.total, 0)
    // Avoid double counting questions that appear in multiple topics of same unit? Unusual, but be safe.
    const seen = new Set()
    let answered = 0
    let correct = 0
    let incorrect = 0
    for (const topic of topics) {
      const topicQuestions = questionList.filter((q) => getQuestionTopicIds(q).includes(topic.id))
      for (const q of topicQuestions) {
        if (seen.has(q.id)) continue
        seen.add(q.id)
        const last = getLatestResult(progress, q.id)
        if (!last) continue
        answered += 1
        if (last.isCorrect) correct += 1
        else incorrect += 1
      }
    }
    return {
      [groupKey]: group.id,
      unitId: group.id,
      title: group.title,
      shortTitle: group.shortTitle ?? group.title,
      total: seen.size,
      answered,
      correct,
      incorrect,
      pending: Math.max(0, seen.size - answered),
      percentage: seen.size > 0 ? Math.round((answered / seen.size) * 100) : 0,
      topics: topicStats,
    }
  })
}

export function getProgressByUnit(progress, questions, blocks = EXAM_BLOCKS) {
  return buildProgressByGroups(progress, questions, blocks, 'unitId', 'topicId')
}

export function getProgressByTopic(progress, questions, blocks = EXAM_BLOCKS) {
  const topics = blocks.flatMap((unit) => unit.topics.map((topic) => ({ ...topic, unitId: unit.id })))
  return topics.map((topic) => {
    const topicQuestions = (Array.isArray(questions) ? questions : []).filter((q) => getQuestionTopicIds(q).includes(topic.id))
    let answered = 0
    let correct = 0
    let incorrect = 0
    for (const q of topicQuestions) {
      const last = getLatestResult(progress, q.id)
      if (!last) continue
      answered += 1
      if (last.isCorrect) correct += 1
      else incorrect += 1
    }
    const total = topicQuestions.length
    return {
      topicId: topic.id,
      unitId: topic.unitId,
      title: topic.title,
      shortTitle: topic.shortTitle ?? topic.title,
      total,
      answered,
      correct,
      incorrect,
      pending: Math.max(0, total - answered),
      percentage: total > 0 ? Math.round((answered / total) * 100) : 0,
    }
  })
}
