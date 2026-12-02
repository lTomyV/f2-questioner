import test from 'node:test'
import assert from 'node:assert/strict'
import {
  EXAM_BLOCKS,
  ALL_TOPICS,
  getTopicsForUnits,
  isPageInTopic,
  getTopicPagesLabel,
} from '../src/data/examScope.js'

test('define exactamente 5 bloques y 16 temas', () => {
  assert.equal(EXAM_BLOCKS.length, 5)
  assert.equal(ALL_TOPICS.length, 16)
  assert.deepEqual(EXAM_BLOCKS.map((block) => block.id), [
    'unit-1', 'unit-2', 'unit-3', 'unit-4', 'block-5',
  ])
})

test('conserva páginas impresas del programa', () => {
  assert.equal(isPageInTopic('force-and-mass', 105), true)
  assert.equal(isPageInTopic('force-and-mass', 117), false)
  assert.equal(isPageInTopic('uniform-circular-dynamics', 84), true)
  assert.equal(isPageInTopic('uniform-circular-dynamics', 139), false)
  assert.equal(getTopicPagesLabel('uniform-circular-dynamics'), 'pp. 84-85, 137-138, 140-142')
})

test('filtra temas por unidades seleccionadas', () => {
  const topics = getTopicsForUnits(['unit-3'])
  assert.deepEqual(topics.map((topic) => topic.id), [
    'center-of-mass',
    'particle-momentum',
  ])
})
