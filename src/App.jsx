import { useEffect, useMemo, useState } from 'react'
import questionBank from './data/questions.json'

const STORAGE_KEY = 'serway-fisica-quiz-progress-v1'
const questions = Array.isArray(questionBank.questions) ? questionBank.questions : []
const questionById = new Map(questions.map((question) => [question.id, question]))
const validQuestionIds = new Set(questionById.keys())

function getRandomUnseenQuestion(seenIds) {
  const seen = new Set(seenIds)
  const available = questions.filter((question) => !seen.has(question.id))

  if (available.length === 0) return null
  return available[Math.floor(Math.random() * available.length)]
}

function readSavedState() {
  if (typeof window === 'undefined') return null

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

function createInitialState() {
  const saved = readSavedState() ?? {}
  const seenQuestionIds = Array.isArray(saved.seenQuestionIds)
    ? [...new Set(saved.seenQuestionIds.filter((id) => validQuestionIds.has(id)))]
    : []

  const results = {}
  if (saved.results && typeof saved.results === 'object' && !Array.isArray(saved.results)) {
    for (const [id, result] of Object.entries(saved.results)) {
      if (
        validQuestionIds.has(id) &&
        result &&
        typeof result.isCorrect === 'boolean' &&
        typeof result.selectedOptionId === 'string'
      ) {
        results[id] = result
      }
    }
  }

  let currentQuestionId = validQuestionIds.has(saved.currentQuestionId)
    ? saved.currentQuestionId
    : null

  if (currentQuestionId && !seenQuestionIds.includes(currentQuestionId)) {
    seenQuestionIds.push(currentQuestionId)
  }

  let selectedOptionId = typeof saved.selectedOptionId === 'string'
    ? saved.selectedOptionId
    : null
  let isVerified = Boolean(saved.isVerified && currentQuestionId && results[currentQuestionId])

  if (!currentQuestionId) {
    const nextQuestion = getRandomUnseenQuestion(seenQuestionIds)
    currentQuestionId = nextQuestion?.id ?? null
    selectedOptionId = null
    isVerified = false
    if (currentQuestionId) seenQuestionIds.push(currentQuestionId)
  }

  const currentQuestion = currentQuestionId ? questionById.get(currentQuestionId) : null
  if (selectedOptionId && !currentQuestion?.options?.some((option) => option.id === selectedOptionId)) {
    selectedOptionId = null
    isVerified = false
  }

  return {
    seenQuestionIds,
    currentQuestionId,
    selectedOptionId,
    isVerified,
    results,
  }
}

function createFreshState() {
  const firstQuestion = getRandomUnseenQuestion([])
  return {
    seenQuestionIds: firstQuestion ? [firstQuestion.id] : [],
    currentQuestionId: firstQuestion?.id ?? null,
    selectedOptionId: null,
    isVerified: false,
    results: {},
  }
}

function Icon({ name, className = 'h-5 w-5' }) {
  const common = {
    className,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.8,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': true,
  }

  if (name === 'atom') {
    return (
      <svg {...common}>
        <ellipse cx="12" cy="12" rx="9" ry="3.8" transform="rotate(30 12 12)" />
        <ellipse cx="12" cy="12" rx="9" ry="3.8" transform="rotate(-30 12 12)" />
        <circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none" />
      </svg>
    )
  }

  if (name === 'check') {
    return <svg {...common}><path d="m5 12 4.2 4.2L19 6.5" /></svg>
  }

  if (name === 'refresh') {
    return <svg {...common}><path d="M20 7v5h-5M4 17v-5h5" /><path d="M5.7 9A7 7 0 0 1 18 6.5L20 12M4 12l2 5.5A7 7 0 0 0 18.3 15" /></svg>
  }

  if (name === 'arrow') {
    return <svg {...common}><path d="M5 12h14m-6-6 6 6-6 6" /></svg>
  }

  if (name === 'bookmark') {
    return <svg {...common}><path d="M6 4.8A1.8 1.8 0 0 1 7.8 3h8.4A1.8 1.8 0 0 1 18 4.8V21l-6-3.8L6 21z" /></svg>
  }

  if (name === 'spark') {
    return <svg {...common}><path d="m12 3 1.5 6.5L20 11l-6.5 1.5L12 19l-1.5-6.5L4 11l6.5-1.5z" /><path d="m19 15 .7 2.3L22 18l-2.3.7L19 21l-.7-2.3L16 18l2.3-.7z" /></svg>
  }

  return null
}

function App() {
  const [quizState, setQuizState] = useState(createInitialState)
  const [showResetConfirmation, setShowResetConfirmation] = useState(false)

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(quizState))
    } catch {
      // La aplicación sigue funcionando aunque el navegador bloquee localStorage.
    }
  }, [quizState])

  const currentQuestion = quizState.currentQuestionId
    ? questionById.get(quizState.currentQuestionId)
    : null

  const totalQuestions = questions.length
  const viewedCount = quizState.seenQuestionIds.length
  const answeredResults = Object.values(quizState.results)
  const answeredCount = answeredResults.length
  const correctCount = answeredResults.filter((result) => result.isCorrect).length
  const progress = totalQuestions > 0 ? (viewedCount / totalQuestions) * 100 : 0
  const correctOption = useMemo(
    () => currentQuestion?.options.find((option) => option.id === currentQuestion.correctOptionId),
    [currentQuestion],
  )

  function selectOption(optionId) {
    if (quizState.isVerified) return
    setQuizState((current) => ({ ...current, selectedOptionId: optionId }))
  }

  function verifyAnswer() {
    setQuizState((current) => {
      if (!current.currentQuestionId || !current.selectedOptionId || current.isVerified) return current
      const question = questionById.get(current.currentQuestionId)
      if (!question) return current

      const isCorrect = current.selectedOptionId === question.correctOptionId
      return {
        ...current,
        isVerified: true,
        results: {
          ...current.results,
          [question.id]: {
            selectedOptionId: current.selectedOptionId,
            isCorrect,
          },
        },
      }
    })
  }

  function goToNextQuestion() {
    setQuizState((current) => {
      const nextQuestion = getRandomUnseenQuestion(current.seenQuestionIds)
      if (!nextQuestion) {
        return {
          ...current,
          currentQuestionId: null,
          selectedOptionId: null,
          isVerified: false,
        }
      }

      return {
        ...current,
        seenQuestionIds: [...current.seenQuestionIds, nextQuestion.id],
        currentQuestionId: nextQuestion.id,
        selectedOptionId: null,
        isVerified: false,
      }
    })
  }

  function resetProgress() {
    setQuizState(createFreshState())
    setShowResetConfirmation(false)
  }

  if (questions.length === 0) {
    return (
      <main className="grid min-h-screen place-items-center p-6">
        <div className="rounded-3xl border border-red-200 bg-white p-8 text-center shadow-xl shadow-slate-200/60">
          <h1 className="text-xl font-bold text-slate-900">No se pudo cargar el banco</h1>
          <p className="mt-2 text-sm text-slate-600">Revisá que el archivo questions.json tenga una propiedad questions con preguntas válidas.</p>
        </div>
      </main>
    )
  }

  return (
    <div className="min-h-screen px-4 py-5 sm:px-6 sm:py-8">
      <div className="mx-auto max-w-5xl">
        <header className="mb-7 flex flex-wrap items-center justify-between gap-4 sm:mb-10">
          <div className="flex items-center gap-3">
            <div className="grid h-11 w-11 place-items-center rounded-2xl bg-slate-900 text-sky-300 shadow-lg shadow-slate-900/15">
              <Icon name="atom" className="h-7 w-7" />
            </div>
            <div>
              <p className="text-sm font-bold tracking-tight text-slate-900">Física I</p>
              <p className="text-xs text-slate-500">Entrenamiento teórico · Serway & Jewett</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="hidden items-center gap-2 rounded-full border border-slate-200/80 bg-white/75 px-3 py-2 text-xs font-medium text-slate-500 shadow-sm sm:flex">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              Progreso guardado en este dispositivo
            </div>
            <button
              type="button"
              onClick={() => setShowResetConfirmation(true)}
              className="focus-ring inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-600 shadow-sm transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900"
            >
              <Icon name="refresh" className="h-4 w-4" />
              Reiniciar
            </button>
          </div>
        </header>

        <section className="mb-6 grid gap-4 sm:grid-cols-[1fr_auto] sm:items-end">
          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.19em] text-blue-600">Banco de preguntas</p>
            <h1 className="max-w-2xl text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
              Poné a prueba tu comprensión.
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-slate-600 sm:text-base">
              Respondé preguntas conceptuales de Física I. Cada pregunta aparece una sola vez hasta que reinicies el recorrido.
            </p>
          </div>

          <div className="flex gap-2 sm:justify-end">
            <StatCard label="Vistas" value={`${viewedCount}/${totalQuestions}`} />
            <StatCard label="Aciertos" value={correctCount} />
          </div>
        </section>

        <section className="mb-6 rounded-2xl border border-slate-200/80 bg-white/80 px-4 py-4 shadow-sm shadow-slate-200/40 sm:px-5">
          <div className="mb-2.5 flex items-center justify-between gap-3 text-xs">
            <span className="font-semibold text-slate-700">Progreso del recorrido</span>
            <span className="font-bold tabular-nums text-slate-500">{Math.round(progress)}%</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-gradient-to-r from-blue-600 to-cyan-400 transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="mt-2 flex justify-between text-[11px] text-slate-400">
            <span>{answeredCount} respondidas</span>
            <span>{totalQuestions - viewedCount} pendientes</span>
          </div>
        </section>

        {currentQuestion ? (
          <main className="overflow-hidden rounded-[1.75rem] border border-slate-200/80 bg-white shadow-xl shadow-slate-300/35">
            <div className="border-b border-slate-100 bg-gradient-to-r from-slate-50 to-blue-50/70 px-5 py-5 sm:px-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-blue-100 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wide text-blue-700">
                    Capítulo {String(currentQuestion.chapter).padStart(2, '0')}
                  </span>
                  <span className="text-xs font-medium text-slate-500">{currentQuestion.chapterTitle}</span>
                </div>
                <DifficultyBadge difficulty={currentQuestion.difficulty} />
              </div>
              <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
                <span className="font-semibold text-slate-700">{currentQuestion.topic}</span>
                <span className="text-slate-300">/</span>
                <span className="font-mono text-[11px] text-slate-400">{currentQuestion.id}</span>
                <span className="text-slate-300">/</span>
                <span>Pregunta {viewedCount} de {totalQuestions}</span>
              </div>
            </div>

            <div className="px-5 py-6 sm:px-8 sm:py-8">
              <h2 className="max-w-3xl text-xl font-bold leading-relaxed tracking-tight text-slate-900 sm:text-2xl">
                {currentQuestion.question}
              </h2>
              <p className="mt-2 text-sm text-slate-500">Seleccioná una opción y verificá tu respuesta.</p>

              <fieldset className="mt-6 space-y-3" disabled={quizState.isVerified}>
                <legend className="sr-only">Opciones de respuesta</legend>
                {currentQuestion.options.map((option, index) => {
                  const isSelected = quizState.selectedOptionId === option.id
                  const isCorrect = option.id === currentQuestion.correctOptionId
                  const showCorrect = quizState.isVerified && isCorrect
                  const showIncorrect = quizState.isVerified && isSelected && !isCorrect

                  let optionStyle = 'border-slate-200 bg-white hover:border-blue-300 hover:bg-blue-50/40'
                  if (isSelected && !quizState.isVerified) {
                    optionStyle = 'border-blue-500 bg-blue-50 ring-2 ring-blue-100'
                  } else if (showCorrect) {
                    optionStyle = 'border-emerald-300 bg-emerald-50'
                  } else if (showIncorrect) {
                    optionStyle = 'border-rose-300 bg-rose-50'
                  } else if (quizState.isVerified) {
                    optionStyle = 'border-slate-100 bg-slate-50/60 opacity-70'
                  }

                  return (
                    <button
                      type="button"
                      key={option.id}
                      onClick={() => selectOption(option.id)}
                      aria-pressed={isSelected}
                      className={`focus-ring group flex w-full items-start gap-3 rounded-2xl border px-4 py-4 text-left transition-all duration-150 sm:gap-4 sm:px-5 ${optionStyle}`}
                    >
                      <span className={`mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-xl text-xs font-extrabold uppercase transition ${
                        showCorrect
                          ? 'bg-emerald-600 text-white'
                          : showIncorrect
                            ? 'bg-rose-600 text-white'
                            : isSelected
                              ? 'bg-blue-600 text-white'
                              : 'bg-slate-100 text-slate-500 group-hover:bg-blue-100 group-hover:text-blue-700'
                      }`}>
                        {showCorrect ? <Icon name="check" className="h-4 w-4" /> : String.fromCharCode(65 + index)}
                      </span>
                      <span className="min-w-0 flex-1 pt-1 text-sm leading-6 text-slate-700 sm:text-[15px]">
                        {option.text}
                      </span>
                      {isSelected && !quizState.isVerified && (
                        <span className="mt-2 h-2.5 w-2.5 shrink-0 rounded-full bg-blue-600" />
                      )}
                      {showIncorrect && <span className="mt-1 text-xs font-bold text-rose-600">Tu elección</span>}
                    </button>
                  )
                })}
              </fieldset>

              {quizState.isVerified && (
                <div className={`mt-6 rounded-2xl border p-4 sm:p-5 ${
                  quizState.results[currentQuestion.id]?.isCorrect
                    ? 'border-emerald-200 bg-emerald-50/80'
                    : 'border-amber-200 bg-amber-50/80'
                }`}>
                  <div className="flex items-start gap-3">
                    <div className={`mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-xl ${
                      quizState.results[currentQuestion.id]?.isCorrect
                        ? 'bg-emerald-600 text-white'
                        : 'bg-amber-500 text-white'
                    }`}>
                      {quizState.results[currentQuestion.id]?.isCorrect
                        ? <Icon name="check" className="h-4 w-4" />
                        : <Icon name="spark" className="h-4 w-4" />}
                    </div>
                    <div>
                      <p className={`text-sm font-bold ${
                        quizState.results[currentQuestion.id]?.isCorrect ? 'text-emerald-900' : 'text-amber-900'
                      }`}>
                        {quizState.results[currentQuestion.id]?.isCorrect ? '¡Respuesta correcta!' : 'No es la opción correcta'}
                      </p>
                      {!quizState.results[currentQuestion.id]?.isCorrect && correctOption && (
                        <p className="mt-1 text-sm leading-6 text-amber-900">
                          La respuesta correcta es: <strong>{correctOption.text}</strong>
                        </p>
                      )}
                      <p className="mt-2 text-sm leading-6 text-slate-700">{currentQuestion.explanation}</p>
                    </div>
                  </div>
                </div>
              )}

              <div className="mt-7 flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs leading-5 text-slate-400">
                  {quizState.isVerified
                    ? 'Tu resultado quedó guardado en este dispositivo.'
                    : 'El progreso se guarda automáticamente en tu navegador.'}
                </p>
                {!quizState.isVerified ? (
                  <button
                    type="button"
                    onClick={verifyAnswer}
                    disabled={!quizState.selectedOptionId}
                    className="focus-ring inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-slate-900 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-slate-900/15 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:shadow-none"
                  >
                    Verificar respuesta
                    <Icon name="check" className="h-4 w-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={goToNextQuestion}
                    className="focus-ring inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700"
                  >
                    Siguiente pregunta
                    <Icon name="arrow" className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          </main>
        ) : (
          <CompletionCard
            totalQuestions={totalQuestions}
            answeredCount={answeredCount}
            correctCount={correctCount}
            onReset={resetProgress}
          />
        )}

        <footer className="mt-6 flex flex-col items-center justify-between gap-2 pb-3 text-center text-[11px] text-slate-400 sm:flex-row sm:text-left">
          <span>Física I · Práctica de conceptos</span>
          <span>El progreso se almacena localmente; no se envían respuestas a ningún servidor.</span>
        </footer>
      </div>

      {showResetConfirmation && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/40 p-4 backdrop-blur-sm" role="presentation">
          <div
            className="w-full max-w-sm rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl"
            role="dialog"
            aria-modal="true"
            aria-labelledby="reset-title"
          >
            <div className="mb-4 grid h-11 w-11 place-items-center rounded-2xl bg-amber-100 text-amber-700">
              <Icon name="refresh" className="h-5 w-5" />
            </div>
            <h2 id="reset-title" className="text-lg font-bold text-slate-900">¿Reiniciar el recorrido?</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Se borrarán las preguntas vistas y los resultados guardados en este navegador.
            </p>
            <div className="mt-6 flex gap-2">
              <button
                type="button"
                onClick={() => setShowResetConfirmation(false)}
                className="focus-ring flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={resetProgress}
                className="focus-ring flex-1 rounded-xl bg-slate-900 px-4 py-3 text-sm font-bold text-white transition hover:bg-rose-700"
              >
                Sí, reiniciar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function StatCard({ label, value }) {
  return (
    <div className="min-w-[5.2rem] rounded-2xl border border-slate-200/80 bg-white px-3 py-2.5 text-center shadow-sm sm:min-w-[6rem]">
      <p className="text-lg font-extrabold leading-5 tracking-tight text-slate-900 tabular-nums">{value}</p>
      <p className="mt-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">{label}</p>
    </div>
  )
}

function DifficultyBadge({ difficulty }) {
  const label = difficulty === 'baja' ? 'Baja' : difficulty === 'alta' ? 'Alta' : 'Media'
  const styles = difficulty === 'baja'
    ? 'bg-emerald-100 text-emerald-700'
    : difficulty === 'alta'
      ? 'bg-rose-100 text-rose-700'
      : 'bg-violet-100 text-violet-700'

  return (
    <span className={`rounded-full px-3 py-1.5 text-[11px] font-bold ${styles}`}>
      Dificultad {label.toLowerCase()}
    </span>
  )
}

function CompletionCard({ totalQuestions, answeredCount, correctCount, onReset }) {
  const percentage = answeredCount > 0 ? Math.round((correctCount / answeredCount) * 100) : 0

  return (
    <main className="rounded-[1.75rem] border border-slate-200/80 bg-white px-6 py-12 text-center shadow-xl shadow-slate-300/35 sm:px-10">
      <div className="mx-auto grid h-16 w-16 place-items-center rounded-3xl bg-emerald-100 text-emerald-700">
        <Icon name="bookmark" className="h-8 w-8" />
      </div>
      <p className="mt-6 text-xs font-bold uppercase tracking-[0.18em] text-emerald-700">Recorrido completado</p>
      <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-950">¡Terminaste el banco!</h2>
      <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-slate-600">
        Ya recorriste las {totalQuestions} preguntas. Podés revisar tu resultado y empezar una nueva ronda aleatoria.
      </p>

      <div className="mx-auto mt-8 grid max-w-sm grid-cols-3 gap-3">
        <ResultStat label="Respondidas" value={answeredCount} />
        <ResultStat label="Correctas" value={correctCount} />
        <ResultStat label="Precisión" value={`${percentage}%`} />
      </div>

      <button
        type="button"
        onClick={onReset}
        className="focus-ring mt-8 inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-slate-900 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-slate-900/15 transition hover:bg-blue-700"
      >
        <Icon name="refresh" className="h-4 w-4" />
        Empezar de nuevo
      </button>
    </main>
  )
}

function ResultStat({ label, value }) {
  return (
    <div className="rounded-2xl bg-slate-50 px-3 py-4">
      <p className="text-2xl font-extrabold tracking-tight text-slate-900 tabular-nums">{value}</p>
      <p className="mt-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">{label}</p>
    </div>
  )
}

export default App
