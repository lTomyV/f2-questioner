import test from 'node:test'
import assert from 'node:assert/strict'
import { EXAM_BLOCKS } from '../src/data/examScope.js'
import {
  createDefaultConfig,
  normalizeConfig,
  getSessionKey,
  getQuestionTopicIds,
  getQuestionUnitIds,
  filterQuestions,
  getQuestionBreakdown,
  buildQueue,
  getSessionStats,
  getRelatedTopicIds,
} from '../src/lib/questions.js'

const questions = [
  {
    id: 'Q1', unitId: 'unit-1', topicId: 'force-and-mass', topicIds: ['force-and-mass'], difficulty: 'facil',
  },
  {
    id: 'Q2', unitId: 'unit-2', topicId: 'constant-force-work', topicIds: ['constant-force-work', 'force-and-mass'], difficulty: 'media',
  },
  {
    id: 'Q3', unitId: 'unit-3', topicId: 'particle-momentum', topicIds: ['particle-momentum'], difficulty: 'dificil',
  },
]

test('createDefaultConfig selecciona todos los temas', () => {
  const config = createDefaultConfig(EXAM_BLOCKS)
  assert.equal(config.mode, 'random')
  assert.equal(config.difficulty, 'all')
  assert.equal(config.unitIds.length, EXAM_BLOCKS.length)
  assert.ok(config.topicIds.length > 0)
})

test('normalizeConfig elimina ids inválidos y mantiene consistencia', () => {
  const config = normalizeConfig({
    mode: 'focused',
    unitIds: ['unit-1', 'nope'],
    topicIds: ['force-and-mass', 'particle-momentum'],
    difficulty: 'media',
  }, EXAM_BLOCKS)
  assert.deepEqual(config.unitIds, ['unit-1'])
  assert.deepEqual(config.topicIds, ['force-and-mass'])
  assert.equal(config.difficulty, 'media')
})

test('filtra por intersección y deduplica integradoras', () => {
  const config = normalizeConfig({
    mode: 'focused',
    unitIds: ['unit-1', 'unit-2'],
    topicIds: ['force-and-mass', 'constant-force-work'],
    difficulty: 'all',
  }, EXAM_BLOCKS)
  const filtered = filterQuestions(questions, config, {})
  assert.deepEqual(filtered.map((q) => q.id), ['Q1', 'Q2'])
})

test('integradora aparece desde ambas unidades', () => {
  const fromUnit1 = filterQuestions(questions, normalizeConfig({ mode: 'focused', unitIds: ['unit-1'], topicIds: ['force-and-mass'], difficulty: 'all' }, EXAM_BLOCKS), {})
  const fromUnit2 = filterQuestions(questions, normalizeConfig({ mode: 'focused', unitIds: ['unit-2'], topicIds: ['constant-force-work'], difficulty: 'all' }, EXAM_BLOCKS), {})
  assert.ok(fromUnit1.some((q) => q.id === 'Q2'))
  assert.ok(fromUnit2.some((q) => q.id === 'Q2'))
})

test('modo errores filtra por último resultado incorrecto', () => {
  const config = normalizeConfig({ mode: 'errors', unitIds: ['unit-1', 'unit-2', 'unit-3'], topicIds: ['force-and-mass', 'constant-force-work', 'particle-momentum'], difficulty: 'all' }, EXAM_BLOCKS)
  const history = {
    Q1: { lastResult: { isCorrect: false } },
    Q2: { lastResult: { isCorrect: true } },
  }
  const filtered = filterQuestions(questions, config, history)
  assert.deepEqual(filtered.map((q) => q.id), ['Q1'])
})

test('filtro vacío produce conjunto vacío', () => {
  const config = normalizeConfig({ mode: 'focused', unitIds: [], topicIds: [], difficulty: 'all' }, EXAM_BLOCKS)
  assert.deepEqual(filterQuestions(questions, config, {}), [])
})

test('buildQueue es determinista con random inyectable y sin repetición', () => {
  const config = normalizeConfig({ mode: 'random', unitIds: ['unit-1', 'unit-2', 'unit-3'], topicIds: ['force-and-mass', 'constant-force-work', 'particle-momentum'], difficulty: 'all' }, EXAM_BLOCKS)
  let seed = 0
  const random = () => { seed = (seed + 0.31) % 1; return seed }
  const q1 = buildQueue(questions, config, {}, random)
  seed = 0
  const q2 = buildQueue(questions, config, {}, random)
  assert.deepEqual(q1, q2)
  assert.equal(new Set(q1).size, q1.length)
  assert.deepEqual([...q1].sort(), ['Q1', 'Q2', 'Q3'])
})

test('getSessionStats calcula totales', () => {
  const stats = getSessionStats({
    queue: ['Q1', 'Q2', 'Q3'],
    answers: {
      Q1: { isCorrect: true },
      Q2: { isCorrect: false },
    },
  })
  assert.deepEqual(stats, { total: 3, answered: 2, correct: 1, incorrect: 1, pending: 1, percentage: 50 })
})

test('helpers exponen temas y unidades de la pregunta', () => {
  assert.deepEqual(getQuestionTopicIds(questions[1]), ['constant-force-work', 'force-and-mass'])
  assert.deepEqual(getRelatedTopicIds(questions[1]), ['force-and-mass'])
  assert.deepEqual(getQuestionUnitIds(questions[1]), ['unit-2', 'unit-1'])
  assert.deepEqual(getQuestionBreakdown(questions, normalizeConfig({ mode: 'random', unitIds: ['unit-1', 'unit-2', 'unit-3'], topicIds: ['force-and-mass', 'constant-force-work', 'particle-momentum'], difficulty: 'all' }, EXAM_BLOCKS)), { total: 3, own: 2, integrative: 1 })
})

test('getSessionKey es estable y ordena ids', () => {
  const a = getSessionKey({ mode: 'random', unitIds: ['unit-2', 'unit-1'], topicIds: ['b', 'a'], difficulty: 'all' })
  const b = getSessionKey({ mode: 'random', unitIds: ['unit-1', 'unit-2'], topicIds: ['a', 'b'], difficulty: 'all' })
  assert.equal(a, b)
})
