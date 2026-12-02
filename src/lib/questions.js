import { EXAM_BLOCKS, TOPIC_BY_ID, UNIT_BY_ID, getTopicUnitId } from '../data/examScope.js'

const VALID_MODES = new Set(['random', 'focused', 'errors'])
const VALID_DIFFICULTIES = new Set(['all', 'facil', 'media', 'dificil'])

function uniq(values) {
  return [...new Set(values)]
}

function sortedUniq(values) {
  return uniq(values).sort()
}

function asArray(value) {
  return Array.isArray(value) ? value : []
}

export function createDefaultConfig(blocks = EXAM_BLOCKS) {
  const unitIds = blocks.map((unit) => unit.id)
  const topicIds = blocks.flatMap((unit) => unit.topics.map((topic) => topic.id))
  return {
    mode: 'random',
    unitIds,
    topicIds,
    difficulty: 'all',
  }
}

export function normalizeConfig(config, blocks = EXAM_BLOCKS) {
  const fallback = createDefaultConfig(blocks)
  const raw = config && typeof config === 'object' ? config : {}
  const mode = VALID_MODES.has(raw.mode) ? raw.mode : fallback.mode
  const difficulty = VALID_DIFFICULTIES.has(raw.difficulty) ? raw.difficulty : 'all'

  const validUnitIds = new Set(blocks.map((unit) => unit.id))
  let unitIds = uniq(asArray(raw.unitIds).filter((id) => validUnitIds.has(id)))
  if (raw.unitIds === undefined) unitIds = fallback.unitIds

  const allowedTopicIds = new Set(
    blocks
      .filter((unit) => unitIds.includes(unit.id))
      .flatMap((unit) => unit.topics.map((topic) => topic.id)),
  )

  let topicIds
  if (raw.topicIds === undefined) {
    topicIds = [...allowedTopicIds]
  } else {
    topicIds = uniq(asArray(raw.topicIds).filter((id) => allowedTopicIds.has(id)))
  }

  return { mode, unitIds, topicIds, difficulty }
}

export function getSessionKey(config) {
  const normalized = normalizeConfig(config)
  const unitPart = sortedUniq(normalized.unitIds).join(',')
  const topicPart = sortedUniq(normalized.topicIds).join(',')
  return `${normalized.mode}|${unitPart}|${topicPart}|${normalized.difficulty}`
}

export function getQuestionTopicIds(question) {
  if (Array.isArray(question?.topicIds) && question.topicIds.length > 0) {
    return uniq(question.topicIds.filter((id) => TOPIC_BY_ID.has(id)))
  }
  return question?.topicId && TOPIC_BY_ID.has(question.topicId) ? [question.topicId] : []
}

export function getQuestionUnitIds(question) {
  const topicIds = getQuestionTopicIds(question)
  const unitIds = topicIds
    .map((topicId) => getTopicUnitId(topicId))
    .filter((unitId) => unitId && UNIT_BY_ID.has(unitId))
  return uniq(unitIds)
}

export function getRelatedTopicIds(question) {
  const primary = question?.topicId
  return getQuestionTopicIds(question).filter((topicId) => topicId !== primary)
}

export function getQuestionBreakdown(questions, config) {
  const filtered = filterQuestions(questions, config, {})
  let integrative = 0
  for (const question of filtered) {
    if (getQuestionTopicIds(question).length > 1) integrative += 1
  }
  return {
    total: filtered.length,
    own: filtered.length - integrative,
    integrative,
  }
}

function isQuestionInErrorHistory(question, history) {
  const entry = history?.[question.id]
  if (!entry) return false
  const last = entry.lastResult ?? entry.lastAttempt ?? entry
  return last?.isCorrect === false
}

export function filterQuestions(questions, config, history = {}) {
  const normalized = normalizeConfig(config)
  const selectedTopics = new Set(normalized.topicIds)
  const selectedDifficulty = normalized.difficulty
  const seen = new Set()
  const result = []

  for (const question of asArray(questions)) {
    if (!question?.id || seen.has(question.id)) continue
    const topicIds = getQuestionTopicIds(question)
    const matchesTopic = topicIds.some((topicId) => selectedTopics.has(topicId))
    if (!matchesTopic) continue
    if (selectedDifficulty !== 'all' && question.difficulty !== selectedDifficulty) continue
    if (normalized.mode === 'errors' && !isQuestionInErrorHistory(question, history)) continue
    seen.add(question.id)
    result.push(question)
  }

  return result
}

export function buildQueue(questions, config, history = {}, random = Math.random) {
  const filtered = filterQuestions(questions, config, history)
  const ids = filtered.map((question) => question.id)
  for (let i = ids.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1))
    ;[ids[i], ids[j]] = [ids[j], ids[i]]
  }
  return ids
}

export function getSessionStats(session) {
  const queue = asArray(session?.queue)
  const answers = session?.answers && typeof session.answers === 'object' ? session.answers : {}
  let correct = 0
  let incorrect = 0
  for (const id of queue) {
    const answer = answers[id]
    if (!answer) continue
    if (answer.isCorrect === true) correct += 1
    else if (answer.isCorrect === false) incorrect += 1
  }
  const answered = correct + incorrect
  const total = queue.length
  const pending = Math.max(0, total - answered)
  const percentage = answered > 0 ? Math.round((correct / answered) * 100) : 0
  return { total, answered, correct, incorrect, pending, percentage }
}
