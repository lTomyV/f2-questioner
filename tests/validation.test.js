import test from 'node:test'
import assert from 'node:assert/strict'
import { validateBank } from '../src/lib/validation.js'

const validQuestion = {
  id: 'FIS-900',
  unitId: 'unit-1',
  topicId: 'force-and-mass',
  topicIds: ['force-and-mass'],
  conceptIds: ['newton-first'],
  difficulty: 'media',
  question: 'Pregunta de prueba',
  options: [
    { id: 'a', text: 'A' }, { id: 'b', text: 'B' },
    { id: 'c', text: 'C' }, { id: 'd', text: 'D' },
  ],
  correctOptionId: 'b',
  explanation: 'Explicación.',
  source: { bookPage: 102, bookPages: [102], verification: 'textbook', related: [] },
}

function bank(question = validQuestion) {
  return { schemaVersion: 2, metadata: { questionCount: 1 }, questions: [question] }
}

test('acepta una pregunta válida', () => {
  assert.deepEqual(validateBank(bank(), { requireCoverage: false }).errors, [])
})

test('rechaza respuesta inexistente y página fuera del tema', () => {
  const result = validateBank(bank({
    ...validQuestion,
    correctOptionId: 'z',
    source: { ...validQuestion.source, bookPage: 130 },
  }), { requireCoverage: false })
  assert.ok(result.errors.some((error) => error.includes('correctOptionId')))
  assert.ok(result.errors.some((error) => error.includes('bookPage')))
})

test('valida referencias de temas secundarios', () => {
  const result = validateBank(bank({
    ...validQuestion,
    topicIds: ['force-and-mass', 'particle-momentum'],
    source: {
      ...validQuestion.source,
      related: [{ topicId: 'particle-momentum', bookPage: 900 }],
    },
  }), { requireCoverage: false })
  assert.ok(result.errors.some((error) => error.includes('related')))
})
