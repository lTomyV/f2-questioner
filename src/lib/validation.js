import { EXAM_BLOCKS, TOPIC_BY_ID, UNIT_BY_ID, isPageInTopic } from '../data/examScope.js'

const VALID_DIFFICULTIES = new Set(['facil', 'media', 'dificil'])
const VALID_VERIFICATIONS = new Set(['textbook', 'solucionario'])

function isObject(value) {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value)
}

function push(errors, condition, message) {
  if (condition) errors.push(message)
}

function normalizeText(text) {
  return String(text ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .replace(/\s+/g, ' ')
    .trim()
}

export function validateQuestion(question, options = {}) {
  const errors = []
  const { requireCoverage = true } = options
  const prefix = `Question ${question?.id ?? '(sin id)'}:`

  if (!isObject(question)) return ['Question: debe ser un objeto']

  push(errors, typeof question.id !== 'string' || !question.id.trim(), `${prefix} id inválido`)
  push(errors, typeof question.unitId !== 'string' || !question.unitId.trim(), `${prefix} unitId inválido`)
  push(errors, typeof question.topicId !== 'string' || !question.topicId.trim(), `${prefix} topicId inválido`)

  const unit = UNIT_BY_ID.get(question.unitId)
  const topic = TOPIC_BY_ID.get(question.topicId)
  push(errors, !unit, `${prefix} unitId inexistente`)
  push(errors, !topic, `${prefix} topicId inexistente`)
  push(errors, Boolean(unit && topic && topic.unitId !== unit.id), `${prefix} topicId no pertenece a unitId`)

  push(errors, !Array.isArray(question.topicIds) || question.topicIds.length === 0, `${prefix} topicIds debe ser un arreglo no vacío`)
  if (Array.isArray(question.topicIds)) {
    const seenTopicIds = new Set()
    for (const topicId of question.topicIds) {
      push(errors, typeof topicId !== 'string' || !TOPIC_BY_ID.has(topicId), `${prefix} topicIds contiene un tema inexistente: ${String(topicId)}`)
      push(errors, seenTopicIds.has(topicId), `${prefix} topicIds contiene duplicados`)
      seenTopicIds.add(topicId)
    }
    push(errors, !question.topicIds.includes(question.topicId), `${prefix} topicId debe estar incluido en topicIds`)
  }

  push(errors, !Array.isArray(question.conceptIds) || question.conceptIds.length === 0, `${prefix} conceptIds debe ser un arreglo no vacío`)
  if (Array.isArray(question.conceptIds) && topic) {
    const topicConceptIds = new Set((topic.concepts || []).map((concept) => concept.id))
    for (const conceptId of question.conceptIds) {
      push(errors, typeof conceptId !== 'string' || !topicConceptIds.has(conceptId), `${prefix} conceptId inválido o ajeno al tema principal: ${String(conceptId)}`)
    }
  }

  push(errors, !VALID_DIFFICULTIES.has(question.difficulty), `${prefix} difficulty inválida`)
  push(errors, question.type !== undefined && question.type !== 'multiple_choice', `${prefix} type debe ser multiple_choice`)
  push(errors, typeof question.question !== 'string' || !question.question.trim(), `${prefix} question inválida`)

  push(errors, !Array.isArray(question.options) || question.options.length !== 4, `${prefix} debe tener exactamente 4 opciones`)
  if (Array.isArray(question.options)) {
    const optionIds = new Set()
    for (const option of question.options) {
      push(errors, !isObject(option), `${prefix} opción inválida`)
      push(errors, typeof option?.id !== 'string' || !option.id.trim(), `${prefix} option.id inválido`)
      push(errors, typeof option?.text !== 'string' || !option.text.trim(), `${prefix} option.text inválido`)
      push(errors, optionIds.has(option?.id), `${prefix} option.id duplicado: ${String(option?.id)}`)
      optionIds.add(option?.id)
    }
    push(errors, !optionIds.has(question.correctOptionId), `${prefix} correctOptionId inexistente`)
  } else {
    push(errors, typeof question.correctOptionId !== 'string', `${prefix} correctOptionId inválido`)
  }

  push(errors, typeof question.explanation !== 'string' || !question.explanation.trim(), `${prefix} explanation inválida`)

  if (!isObject(question.source)) {
    errors.push(`${prefix} source inválido`)
  } else {
    const { source } = question
    push(errors, !Number.isInteger(source.bookPage), `${prefix} source.bookPage debe ser entero`)
    if (Number.isInteger(source.bookPage) && topic) {
      push(errors, !isPageInTopic(topic.id, source.bookPage), `${prefix} source.bookPage fuera del tema principal`)
    }
    push(errors, !Array.isArray(source.bookPages) || source.bookPages.length === 0, `${prefix} source.bookPages debe ser arreglo no vacío`)
    if (Array.isArray(source.bookPages)) {
      for (const page of source.bookPages) {
        push(errors, !Number.isInteger(page), `${prefix} source.bookPages contiene página inválida`)
      }
      if (Number.isInteger(source.bookPage)) {
        push(errors, !source.bookPages.includes(source.bookPage), `${prefix} source.bookPages debe incluir bookPage`)
      }
    }
    push(errors, !VALID_VERIFICATIONS.has(source.verification), `${prefix} source.verification inválida`)

    push(errors, !Array.isArray(source.related), `${prefix} source.related debe ser un arreglo`)
    if (Array.isArray(source.related)) {
      const secondaryTopicIds = Array.isArray(question.topicIds)
        ? question.topicIds.filter((id) => id !== question.topicId)
        : []
      const relatedTopicIds = new Set()
      for (const related of source.related) {
        if (!isObject(related)) {
          errors.push(`${prefix} source.related contiene una referencia inválida`)
          continue
        }
        push(errors, typeof related.topicId !== 'string' || !TOPIC_BY_ID.has(related.topicId), `${prefix} related.topicId inexistente: ${String(related?.topicId)}`)
        push(errors, relatedTopicIds.has(related.topicId), `${prefix} related.topicId duplicado: ${String(related?.topicId)}`)
        relatedTopicIds.add(related.topicId)
        push(errors, !Number.isInteger(related.bookPage), `${prefix} related.bookPage debe ser entero para ${String(related?.topicId)}`)
        if (Number.isInteger(related.bookPage) && typeof related.topicId === 'string' && TOPIC_BY_ID.has(related.topicId)) {
          push(errors, !isPageInTopic(related.topicId, related.bookPage), `${prefix} related.bookPage fuera del tema ${related.topicId}`)
        }
        push(errors, !Array.isArray(related.bookPages) || related.bookPages.length === 0, `${prefix} related.bookPages inválido para ${String(related?.topicId)}`)
        if (Array.isArray(related.bookPages)) {
          for (const page of related.bookPages) {
            push(errors, !Number.isInteger(page), `${prefix} related.bookPages contiene página inválida para ${String(related?.topicId)}`)
          }
          if (Number.isInteger(related.bookPage)) {
            push(errors, !related.bookPages.includes(related.bookPage), `${prefix} related.bookPages debe incluir bookPage para ${String(related?.topicId)}`)
          }
        }
      }

      for (const topicId of secondaryTopicIds) {
        push(errors, !relatedTopicIds.has(topicId), `${prefix} falta referencia related para tema secundario ${topicId}`)
      }
      for (const relatedTopicId of relatedTopicIds) {
        push(errors, !secondaryTopicIds.includes(relatedTopicId), `${prefix} related contiene tema no declarado en topicIds: ${relatedTopicId}`)
      }
    }
  }

  // requireCoverage is bank-level; kept in signature for API consistency.
  void requireCoverage
  return errors
}

export function validateBank(bank, options = {}) {
  const { requireCoverage = true } = options
  const errors = []
  const warnings = []
  const questions = Array.isArray(bank?.questions) ? bank.questions : []

  push(errors, !isObject(bank), 'Bank: debe ser un objeto')
  if (!isObject(bank)) return { errors, warnings, stats: {} }

  push(errors, bank.schemaVersion !== 2, 'Bank: schemaVersion debe ser 2')
  push(errors, !isObject(bank.metadata), 'Bank: metadata debe ser un objeto')
  push(errors, !Array.isArray(bank.questions), 'Bank: questions debe ser un arreglo')

  const ids = new Set()
  const statements = new Map()
  for (const question of questions) {
    if (ids.has(question?.id)) errors.push(`Bank: id duplicado ${question?.id}`)
    ids.add(question?.id)

    const statementKey = normalizeText(question?.question)
    if (statementKey) {
      if (statements.has(statementKey)) {
        errors.push(`Bank: enunciado duplicado entre ${statements.get(statementKey)} y ${question?.id}`)
      } else {
        statements.set(statementKey, question?.id)
      }
    }

    errors.push(...validateQuestion(question, { requireCoverage }))
  }

  const questionCount = questions.length
  const metadataCount = bank.metadata?.questionCount
  push(errors, metadataCount !== undefined && metadataCount !== questionCount, 'Bank: metadata.questionCount no coincide con questions.length')

  const ownCounts = new Map()
  const availableCounts = new Map()
  const difficultiesByTopic = new Map()
  const conceptsCoveredByTopic = new Map()
  for (const topic of EXAM_BLOCKS.flatMap((unit) => unit.topics)) {
    ownCounts.set(topic.id, 0)
    availableCounts.set(topic.id, 0)
    difficultiesByTopic.set(topic.id, new Set())
    conceptsCoveredByTopic.set(topic.id, new Set())
  }
  for (const question of questions) {
    const topicId = question?.topicId
    if (typeof topicId === 'string' && ownCounts.has(topicId)) {
      ownCounts.set(topicId, (ownCounts.get(topicId) || 0) + 1)
      if (VALID_DIFFICULTIES.has(question.difficulty)) {
        difficultiesByTopic.get(topicId).add(question.difficulty)
      }
      if (Array.isArray(question.conceptIds)) {
        for (const conceptId of question.conceptIds) conceptsCoveredByTopic.get(topicId).add(conceptId)
      }
    }
    const topicIds = Array.isArray(question?.topicIds) ? [...new Set(question.topicIds)] : []
    for (const tid of topicIds) {
      if (availableCounts.has(tid)) {
        availableCounts.set(tid, (availableCounts.get(tid) || 0) + 1)
      }
    }
  }

  if (requireCoverage) {
    for (const unit of EXAM_BLOCKS) {
      for (const topic of unit.topics) {
        const own = ownCounts.get(topic.id) || 0
        const difficulties = difficultiesByTopic.get(topic.id) || new Set()
        const coveredConcepts = conceptsCoveredByTopic.get(topic.id) || new Set()
        push(errors, own < 3, `Coverage: el tema ${topic.id} tiene ${own} preguntas propias; mínimo 3`)
        push(errors, difficulties.size < 2, `Coverage: el tema ${topic.id} debe tener al menos 2 dificultades`)
        for (const concept of topic.concepts || []) {
          push(errors, !coveredConcepts.has(concept.id), `Coverage: el tema ${topic.id} no cubre el concepto ${concept.id}`)
        }
      }
    }
  }

  const integrativeCount = questions.filter((q) => Array.isArray(q?.topicIds) && new Set(q.topicIds).size > 1).length
  const stats = {
    questionCount,
    integrativeCount,
    ownByTopic: Object.fromEntries(ownCounts),
    availableByTopic: Object.fromEntries(availableCounts),
  }

  return { errors, warnings, stats }
}
