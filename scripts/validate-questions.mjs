#!/usr/bin/env node
import fs from 'node:fs'
import path from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'
import { validateBank } from '../src/lib/validation.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const root = path.resolve(__dirname, '..')
const questionsPath = path.join(root, 'src', 'data', 'questions.json')

const allowIncomplete = process.argv.includes('--allow-incomplete')

let bank
try {
  bank = JSON.parse(fs.readFileSync(questionsPath, 'utf8'))
} catch (error) {
  console.error(`No se pudo leer o parsear ${questionsPath}`)
  console.error(error instanceof Error ? error.message : String(error))
  process.exit(1)
}

const result = validateBank(bank, { requireCoverage: !allowIncomplete })

console.log(`Preguntas: ${result.stats.questionCount ?? 0}`)
console.log(`Integradoras: ${result.stats.integrativeCount ?? 0}`)
console.log(`Errores: ${result.errors.length}`)
console.log(`Advertencias: ${result.warnings.length}`)

for (const warning of result.warnings) {
  console.warn(`WARN: ${warning}`)
}
for (const error of result.errors) {
  console.error(`ERROR: ${error}`)
}

if (result.errors.length > 0) {
  process.exit(1)
}

console.log('Validación OK')
