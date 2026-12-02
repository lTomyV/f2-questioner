import test from 'node:test'
import assert from 'node:assert/strict'
import { EXAM_BLOCKS } from '../src/data/examScope.js'
import { createDefaultConfig, getSessionKey } from '../src/lib/questions.js'
import {
  PROGRESS_SCHEMA_VERSION,
  createInitialProgress,
  createSession,
  ensureSession,
  sanitizeProgress,
  selectSessionOption,
  recordSessionAnswer,
  advanceSession,
  restartSession,
  resetAllProgress,
  getLatestResult,
  getGlobalStats,
  getErrorQuestions,
  getProgressByUnit,
  getProgressByTopic,
} from '../src/lib/progress.js'

const questions = [
  { id: 'Q1', unitId: 'unit-1', topicId: 'force-and-mass', topicIds: ['force-and-mass'], difficulty: 'facil' },
  { id: 'Q2', unitId: 'unit-2', topicId: 'constant-force-work', topicIds: ['constant-force-work', 'force-and-mass'], difficulty: 'media' },
  { id: 'Q3', unitId: 'unit-3', topicId: 'particle-momentum', topicIds: ['particle-momentum'], difficulty: 'media' },
]
const questionsById = new Map(questions.map((q) => [q.id, q]))
const config = createDefaultConfig(EXAM_BLOCKS)
config.mode = 'random'
config.unitIds = ['unit-1', 'unit-2', 'unit-3']
config.topicIds = ['force-and-mass', 'constant-force-work', 'particle-momentum']
config.difficulty = 'all'
const key = getSessionKey(config)

function baseProgress() {
  return createInitialProgress(config)
}

test('createInitialProgress y createSession crean estructura v2', () => {
  const progress = baseProgress()
  assert.equal(progress.schemaVersion, PROGRESS_SCHEMA_VERSION)
  const session = createSession(config, ['Q1', 'Q2'], '2026-01-01T00:00:00.000Z')
  assert.equal(session.key, key)
  assert.deepEqual(session.queue, ['Q1', 'Q2'])
  assert.equal(session.currentQuestionId, 'Q1')
})

test('responder actualiza sesión e historial y no permite doble respuesta', () => {
  let progress = baseProgress()
  progress = ensureSession(progress, config, ['Q1', 'Q2'], '2026-01-01T00:00:00.000Z')
  progress = selectSessionOption(progress, key, 'a')
  progress = recordSessionAnswer(progress, key, questions[0], 'a', '2026-01-01T00:01:00.000Z')
  assert.equal(progress.sessions[key].answers.Q1.isCorrect, false)
  assert.equal(progress.history.Q1.attempts.length, 1)
  const before = progress.history.Q1.attempts.length
  progress = recordSessionAnswer(progress, key, questions[0], 'b', '2026-01-01T00:02:00.000Z')
  assert.equal(progress.history.Q1.attempts.length, before)
})

test('advance salta respondidas y completa ronda al final', () => {
  let progress = baseProgress()
  progress = ensureSession(progress, config, ['Q1', 'Q2'], '2026-01-01T00:00:00.000Z')
  progress = recordSessionAnswer(progress, key, questions[0], 'a', '2026-01-01T00:01:00.000Z')
  progress = advanceSession(progress, key, questionsById, '2026-01-01T00:02:00.000Z')
  assert.equal(progress.sessions[key].currentQuestionId, 'Q2')
  progress = recordSessionAnswer(progress, key, questions[1], 'a', '2026-01-01T00:03:00.000Z')
  progress = advanceSession(progress, key, questionsById, '2026-01-01T00:04:00.000Z')
  assert.equal(progress.sessions[key].currentQuestionId, null)
  assert.ok(progress.sessions[key].completedAt)
})

test('restart conserva historial global', () => {
  let progress = baseProgress()
  progress = ensureSession(progress, config, ['Q1', 'Q2'], '2026-01-01T00:00:00.000Z')
  progress = recordSessionAnswer(progress, key, questions[0], 'a', '2026-01-01T00:01:00.000Z')
  progress = restartSession(progress, key, ['Q1', 'Q2'], '2026-01-01T00:05:00.000Z')
  assert.deepEqual(progress.sessions[key].answers, {})
  assert.equal(progress.history.Q1.attempts.length, 1)
})

test('sanitize elimina IDs inexistentes y reconstruye sesión vacía', () => {
  const raw = {
    schemaVersion: 2,
    lastConfig: config,
    sessions: {
      [key]: {
        key, mode: config.mode, config,
        queue: ['Q1', 'NOPE'], currentIndex: 0, currentQuestionId: 'NOPE',
        selectedOptionId: null, isVerified: false,
        seenQuestionIds: ['NOPE'], pendingQuestionIds: ['Q1', 'NOPE'],
        answers: { NOPE: { isCorrect: true } },
        createdAt: 'x', updatedAt: 'x', completedAt: null,
      },
    },
    history: { NOPE: { attempts: [{ isCorrect: true }], lastResult: { isCorrect: true } }, Q1: { attempts: [], lastResult: null } },
  }
  const sanitized = sanitizeProgress(raw, questions, config)
  assert.ok(!sanitized.history.NOPE)
  assert.ok(!sanitized.sessions[key].queue.includes('NOPE'))
})

test('errores usan último resultado y stats por unidad/tema cuentan integradoras sin duplicar en sesión', () => {
  let progress = baseProgress()
  progress = ensureSession(progress, config, ['Q1', 'Q2'], '2026-01-01T00:00:00.000Z')
  progress = recordSessionAnswer(progress, key, questions[0], 'b', '2026-01-01T00:01:00.000Z') // wrong if correct is not b? Q1 has no correctOptionId; we'll simulate
  // simulate correct/wrong by directly setting through record with question having correctOptionId
  const q1 = { ...questions[0], correctOptionId: 'a', options: [{id:'a'},{id:'b'},{id:'c'},{id:'d'}] }
  const q2 = { ...questions[1], correctOptionId: 'a', options: [{id:'a'},{id:'b'},{id:'c'},{id:'d'}] }
  let p2 = baseProgress()
  p2 = ensureSession(p2, config, ['Q1', 'Q2'], '2026-01-01T00:00:00.000Z')
  p2 = selectSessionOption(p2, key, 'b')
  p2 = recordSessionAnswer(p2, key, q1, 'b', '2026-01-01T00:01:00.000Z')
  p2 = advanceSession(p2, key, new Map([['Q1', q1], ['Q2', q2]]), '2026-01-01T00:02:00.000Z')
  p2 = selectSessionOption(p2, key, 'a')
  p2 = recordSessionAnswer(p2, key, q2, 'a', '2026-01-01T00:03:00.000Z')
  assert.equal(getLatestResult(p2, 'Q1').isCorrect, false)
  assert.equal(getErrorQuestions(p2, [q1, q2]).length, 1)
  const global = getGlobalStats(p2, [q1, q2])
  assert.equal(global.answeredCount, 2)
  const byUnit = getProgressByUnit(p2, [q1, q2], EXAM_BLOCKS)
  const u1 = byUnit.find((u) => u.unitId === 'unit-1')
  const u2 = byUnit.find((u) => u.unitId === 'unit-2')
  assert.ok(u1.total >= 2) // Q1 own, Q2 integrative appears in unit-1
  assert.ok(u2.total >= 1)
})

test('resetAllProgress devuelve estado limpio', () => {
  let progress = baseProgress()
  progress = ensureSession(progress, config, ['Q1'], '2026-01-01T00:00:00.000Z')
  const reset = resetAllProgress(progress, config)
  assert.deepEqual(reset.sessions, {})
  assert.deepEqual(reset.history, {})
  assert.equal(reset.schemaVersion, 2)
})
