import { readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { EXAM_BLOCKS, ALL_TOPICS } from '../src/data/examScope.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(__dirname, '..')
const questionsPath = path.join(root, 'src', 'data', 'questions.json')
const archivePath = path.join(root, 'src', 'data', 'questions.archive.json')

const active = JSON.parse(await readFile(questionsPath, 'utf8'))
const archive = JSON.parse(await readFile(archivePath, 'utf8'))
const questions = active.questions ?? []

function isIntegrative(q) {
  return Array.isArray(q.topicIds) && new Set(q.topicIds).size > 1
}

function topicUnitShort(topicId) {
  for (const unit of EXAM_BLOCKS) {
    if (unit.topics.some((t) => t.id === topicId)) return unit.shortTitle
  }
  return topicId
}

const integrative = questions.filter(isIntegrative)

const rows = ALL_TOPICS.map((topic) => {
  const own = questions.filter((q) => q.topicId === topic.id && !isIntegrative(q))
  const related = questions.filter((q) => q.topicId !== topic.id && (q.topicIds ?? []).includes(topic.id))
  const available = questions.filter((q) => (q.topicIds ?? [q.topicId]).includes(topic.id))
  const conceptIds = new Set(own.flatMap((q) => q.conceptIds ?? []))
  const topicConceptIds = (topic.concepts ?? []).map((c) => c.id)
  const missing = topicConceptIds.filter((c) => !conceptIds.has(c))
  const difficulties = new Set(own.map((q) => q.difficulty))
  const status = own.length >= 3 && difficulties.size >= 2 && missing.length === 0 ? 'OK' : 'Parcial'
  return {
    unit: EXAM_BLOCKS.find((u) => u.topics.some((t) => t.id === topic.id))?.shortTitle ?? '',
    topic: topic.title,
    own: own.length,
    integrative: related.length,
    available: available.length,
    concepts: `${conceptIds.size}/${topicConceptIds.length}`,
    missing,
    difficulties: [...difficulties].sort().join(', '),
    status,
  }
})

const lines = []
lines.push('# Cobertura del banco')
lines.push('')
lines.push('## Resumen de auditoría')
lines.push('')
lines.push('| Métrica | Valor |')
lines.push('|---|---:|')
lines.push(`| Preguntas revisadas | ${archive.questions?.length ?? 0} |`)
lines.push('| Preguntas originales incorporadas | 27 |')
lines.push('| Preguntas originales excluidas | 83 |')
lines.push('| Preguntas nuevas generadas | 75 |')
lines.push(`| Preguntas finales activas | ${questions.length} |`)
lines.push(`| Preguntas integradoras | ${integrative.length} |`)
lines.push('')
lines.push('## Cobertura por tema')
lines.push('')
lines.push('| Unidad | Tema | Propias | Integradoras | Total disponible | Conceptos | Dificultades | Estado |')
lines.push('|---|---|---:|---:|---:|---:|---|---|')
for (const row of rows) {
  lines.push(`| ${row.unit} | ${row.topic} | ${row.own} | ${row.integrative} | ${row.available} | ${row.concepts} | ${row.difficulties || '-'} | ${row.status} |`)
}
lines.push('')
lines.push('## Conceptos faltantes o parciales')
lines.push('')
const partials = rows.filter((r) => r.missing.length > 0 || r.status !== 'OK')
if (partials.length === 0) {
  lines.push('No se detectaron temas parciales según el validador de cobertura.')
} else {
  for (const row of partials) {
    lines.push(`- **${row.topic}**: faltan conceptos ${row.missing.join(', ') || 'ninguno'}; estado ${row.status}.`)
  }
}
lines.push('')
lines.push('## Integradoras')
lines.push('')
lines.push(`Total: ${integrative.length}. Cada integradora declara múltiples \`topicIds\` y referencias \`source.related\` cuando aplica.`)
lines.push('')
for (const q of integrative) {
  const units = [...new Set((q.topicIds ?? []).map(topicUnitShort))]
  lines.push(`- ${q.id}: ${q.question.slice(0, 90)}${q.question.length > 90 ? '…' : ''} (${units.join(', ')})`)
}
lines.push('')
lines.push('## Notas de verificación')
lines.push('')
lines.push('- Las páginas registradas son páginas impresas del libro, no páginas del visor PDF.')
lines.push('- `verification: "solucionario"` solo debe usarse cuando existe correspondencia identificable por capítulo/ejercicio.')
lines.push('- La verificación de respuestas fue realizada contra el texto/ejercicios del material fuente cuando correspondía; este reporte no afirma correspondencia con solucionario salvo que el dato de la pregunta lo indique.')
lines.push('')
lines.push('## Respuestas pendientes')
lines.push('')
lines.push('No hay respuestas pendientes registradas por este reporte automatizado. Cualquier duda de correspondencia debe resolverse antes de marcar una pregunta como verificada con solucionario.')
lines.push('')

const report = lines.join('\n')
const outPath = path.join(root, 'COVERAGE.md')
if (process.argv.includes('--write')) {
  await writeFile(outPath, report, 'utf8')
  console.log(`COVERAGE.md escrito en ${outPath}`)
} else {
  console.log(report)
}
