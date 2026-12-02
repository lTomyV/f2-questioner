import { useCallback, useEffect, useMemo, useState } from 'react'
import questionBank from '../data/questions.json'
import { EXAM_BLOCKS } from '../data/examScope.js'
import {
  buildQueue,
  createDefaultConfig,
  filterQuestions,
  getQuestionBreakdown,
  getSessionKey,
  getSessionStats,
  normalizeConfig,
} from '../lib/questions.js'
import {
  advanceSession,
  createInitialProgress,
  ensureSession,
  getErrorQuestions,
  getGlobalStats,
  getProgressByTopic,
  getProgressByUnit,
  recordSessionAnswer,
  restartSession,
  resetAllProgress,
  sanitizeProgress,
  selectSessionOption,
} from '../lib/progress.js'
import { getBrowserStorage, safeRead, safeWrite } from '../lib/storage.js'

const questions = Array.isArray(questionBank.questions) ? questionBank.questions : []
const questionsById = new Map(questions.map((question) => [question.id, question]))

function initProgress() {
  const storage = getBrowserStorage()
  const fallback = createDefaultConfig(EXAM_BLOCKS)
  const read = safeRead(storage)
  const base = read.data
    ? sanitizeProgress(read.data, questions, read.data.lastConfig ?? fallback)
    : createInitialProgress(fallback)
  const config = normalizeConfig(base.lastConfig ?? fallback, EXAM_BLOCKS)
  const sessionKey = getSessionKey(config)
  const filtered = filterQuestions(questions, config, base.history)
  const queue = buildQueue(filtered, config, base.history)
  const ensured = ensureSession(base, config, queue, new Date().toISOString())
  return { progress: ensured, storageError: read.error }
}

function withEnsuredSession(progress, config, now = new Date().toISOString()) {
  const normalized = normalizeConfig(config, EXAM_BLOCKS)
  const key = getSessionKey(normalized)
  const filtered = filterQuestions(questions, normalized, progress.history)
  const queue = buildQueue(filtered, normalized, progress.history)
  return ensureSession({ ...progress, lastConfig: normalized }, normalized, queue, now)
}

export function useQuizEngine() {
  const [{ progress, storageError }, setState] = useState(initProgress)

  useEffect(() => {
    const storage = getBrowserStorage()
    const result = safeWrite(storage, progress)
    if (!result.ok) {
      setState((current) => ({ ...current, storageError: result.error }))
    }
  }, [progress])

  const config = normalizeConfig(progress.lastConfig ?? createDefaultConfig(EXAM_BLOCKS), EXAM_BLOCKS)
  const sessionKey = getSessionKey(config)
  const session = progress.sessions?.[sessionKey] ?? null
  const currentQuestion = session?.currentQuestionId ? questionsById.get(session.currentQuestionId) ?? null : null
  const filteredQuestions = useMemo(
    () => filterQuestions(questions, config, progress.history),
    [config, progress.history],
  )
  const stats = useMemo(
    () => session ? getSessionStats(session) : { total: 0, answered: 0, correct: 0, incorrect: 0, pending: 0, percentage: 0 },
    [session],
  )
  const globalStats = useMemo(() => getGlobalStats(progress, questions), [progress])
  const unitProgress = useMemo(() => getProgressByUnit(progress, questions, EXAM_BLOCKS), [progress])
  const topicProgress = useMemo(() => getProgressByTopic(progress, questions, EXAM_BLOCKS), [progress])
  const errorCount = useMemo(() => getErrorQuestions(progress, questions).length, [progress])
  const breakdown = useMemo(() => getQuestionBreakdown(questions, config), [config, progress.history])

  const updateProgress = useCallback((updater) => {
    setState((current) => {
      const nextProgress = updater(current.progress)
      return { ...current, progress: nextProgress }
    })
  }, [])

  const setConfig = useCallback((nextConfig) => {
    setState((current) => {
      const normalized = normalizeConfig(nextConfig, EXAM_BLOCKS)
      const next = withEnsuredSession(current.progress, normalized)
      return { ...current, progress: next }
    })
  }, [])

  const setMode = useCallback((mode) => setConfig({ ...config, mode }), [config, setConfig])

  const toggleUnit = useCallback((unitId) => {
    const unitIds = new Set(config.unitIds)
    if (unitIds.has(unitId)) unitIds.delete(unitId)
    else unitIds.add(unitId)
    const nextUnitIds = EXAM_BLOCKS.map((u) => u.id).filter((id) => unitIds.has(id))
    const allowedTopics = new Set(EXAM_BLOCKS.filter((u) => nextUnitIds.includes(u.id)).flatMap((u) => u.topics.map((t) => t.id)))
    const nextTopicIds = config.topicIds.filter((id) => allowedTopics.has(id))
    // when adding a unit, include its topics
    if (!config.unitIds.includes(unitId) && nextUnitIds.includes(unitId)) {
      const unit = EXAM_BLOCKS.find((u) => u.id === unitId)
      for (const t of unit?.topics ?? []) nextTopicIds.push(t.id)
    }
    setConfig({ ...config, unitIds: nextUnitIds, topicIds: Array.from(new Set(nextTopicIds)) })
  }, [config, setConfig])

  const selectAllUnits = useCallback(() => {
    const all = createDefaultConfig(EXAM_BLOCKS)
    setConfig({ ...config, unitIds: all.unitIds, topicIds: all.topicIds })
  }, [config, setConfig])

  const toggleTopic = useCallback((topicId) => {
    const topicIds = new Set(config.topicIds)
    if (topicIds.has(topicId)) topicIds.delete(topicId)
    else topicIds.add(topicId)
    setConfig({ ...config, topicIds: Array.from(topicIds) })
  }, [config, setConfig])

  const selectAllTopics = useCallback(() => {
    const allowedTopics = EXAM_BLOCKS
      .filter((u) => config.unitIds.includes(u.id))
      .flatMap((u) => u.topics.map((t) => t.id))
    setConfig({ ...config, topicIds: allowedTopics })
  }, [config, setConfig])

  const clearTopics = useCallback(() => {
    setConfig({ ...config, topicIds: [] })
  }, [config, setConfig])

  const selectOnlyUnit = useCallback((unitId) => {
    const unit = EXAM_BLOCKS.find((u) => u.id === unitId)
    if (!unit) return
    setConfig({ ...config, unitIds: [unitId], topicIds: unit.topics.map((t) => t.id) })
  }, [config, setConfig])

  const selectOnlyTopic = useCallback((topicId) => {
    const unit = EXAM_BLOCKS.find((u) => u.topics.some((t) => t.id === topicId))
    if (!unit) return
    setConfig({ ...config, unitIds: [unit.id], topicIds: [topicId] })
  }, [config, setConfig])

  const setDifficulty = useCallback((difficulty) => setConfig({ ...config, difficulty }), [config, setConfig])

  const selectOption = useCallback((optionId) => {
    updateProgress((p) => selectSessionOption(p, sessionKey, optionId))
  }, [sessionKey, updateProgress])

  const verify = useCallback(() => {
    setState((current) => {
      const key = getSessionKey(normalizeConfig(current.progress.lastConfig ?? config, EXAM_BLOCKS))
      const sess = current.progress.sessions?.[key]
      const q = sess?.currentQuestionId ? questionsById.get(sess.currentQuestionId) : null
      if (!sess || !q || !sess.selectedOptionId || sess.isVerified) return current
      const next = recordSessionAnswer(current.progress, key, q, sess.selectedOptionId, new Date().toISOString())
      return { ...current, progress: next }
    })
  }, [config])

  const next = useCallback(() => {
    updateProgress((p) => advanceSession(p, sessionKey, questionsById, new Date().toISOString()))
  }, [sessionKey, updateProgress])

  const restartRound = useCallback(() => {
    setState((current) => {
      const normalized = normalizeConfig(current.progress.lastConfig ?? config, EXAM_BLOCKS)
      const key = getSessionKey(normalized)
      const sess = current.progress.sessions?.[key]
      const queue = sess?.queue ?? buildQueue(filterQuestions(questions, normalized, current.progress.history), normalized, current.progress.history)
      const next = restartSession(current.progress, key, queue, new Date().toISOString())
      return { ...current, progress: next }
    })
  }, [config])

  const newRound = useCallback(() => {
    setState((current) => {
      const normalized = normalizeConfig(current.progress.lastConfig ?? config, EXAM_BLOCKS)
      const key = getSessionKey(normalized)
      const filtered = filterQuestions(questions, normalized, current.progress.history)
      const queue = buildQueue(filtered, normalized, current.progress.history)
      const base = cloneProgress(current.progress)
      if (base.sessions?.[key]) delete base.sessions[key]
      const next = ensureSession(base, normalized, queue, new Date().toISOString())
      return { ...current, progress: next }
    })
  }, [config])

  const resetAll = useCallback(() => {
    setState((current) => {
      const normalized = createDefaultConfig(EXAM_BLOCKS)
      const reset = resetAllProgress(current.progress, normalized)
      const next = withEnsuredSession(reset, normalized)
      return { progress: next, storageError: null }
    })
  }, [])

  return {
    config,
    sessionKey,
    session,
    currentQuestion,
    filteredQuestions,
    stats,
    globalStats,
    unitProgress,
    topicProgress,
    errorCount,
    breakdown,
    storageError,
    actions: {
      setMode,
      toggleUnit,
      selectAllUnits,
      selectOnlyUnit,
      toggleTopic,
      selectAllTopics,
      selectOnlyTopic,
      clearTopics,
      setDifficulty,
      selectOption,
      verify,
      next,
      restartRound,
      newRound,
      resetAll,
    },
  }
}

function cloneProgress(progress) {
  return typeof structuredClone === 'function' ? structuredClone(progress) : JSON.parse(JSON.stringify(progress))
}
