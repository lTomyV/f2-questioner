import { DIFFICULTIES, TOPIC_BY_ID, UNIT_BY_ID } from '../data/examScope.js'
import { Icon } from './Icon.jsx'

function difficultyLabel(difficulty) {
  return DIFFICULTIES.find((d) => d.id === difficulty)?.label ?? difficulty
}

function difficultyStyles(difficulty) {
  if (difficulty === 'facil') return 'bg-emerald-100 text-emerald-700'
  if (difficulty === 'dificil') return 'bg-rose-100 text-rose-700'
  return 'bg-violet-100 text-violet-700'
}

export function QuestionCard({ question, session, stats, onSelectOption, onVerify, onNext }) {
  if (!question || !session) return null
  const unit = UNIT_BY_ID.get(question.unitId)
  const topic = TOPIC_BY_ID.get(question.topicId)
  const relatedTopics = (question.topicIds || [])
    .filter((id) => id !== question.topicId)
    .map((id) => TOPIC_BY_ID.get(id))
    .filter(Boolean)
  const selectedOptionId = session.isVerified
    ? session.answers?.[question.id]?.selectedOptionId ?? session.selectedOptionId
    : session.selectedOptionId
  const verified = Boolean(session.isVerified && session.answers?.[question.id])
  const answer = session.answers?.[question.id]
  const correctOption = question.options.find((option) => option.id === question.correctOptionId)
  const progressText = `${Math.min(stats.answered + (verified ? 0 : 1), stats.total)} de ${stats.total}`

  return (
    <main className="overflow-hidden rounded-[1.75rem] border border-slate-200/80 bg-white shadow-xl shadow-slate-300/35">
      <div className="border-b border-slate-100 bg-gradient-to-r from-slate-50 to-blue-50/70 px-5 py-5 sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-blue-100 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wide text-blue-700">
              {unit?.shortTitle ?? question.unitId}
            </span>
            <span className="text-xs font-medium text-slate-500">{topic?.title ?? question.topicId}</span>
          </div>
          <span className={`rounded-full px-3 py-1.5 text-[11px] font-bold ${difficultyStyles(question.difficulty)}`}>
            Dificultad {difficultyLabel(question.difficulty).toLowerCase()}
          </span>
        </div>
        {relatedTopics.length > 0 && (
          <p className="mt-3 text-xs text-slate-500">
            <span className="font-semibold text-slate-600">Relacionada con:</span> {relatedTopics.map((t) => t.title).join(', ')}
          </p>
        )}
        <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
          <span className="font-semibold text-slate-700">p. {question.source?.bookPage}</span>
          <span className="text-slate-300">/</span>
          <span className="font-mono text-[11px] text-slate-400">{question.id}</span>
          <span className="text-slate-300">/</span>
          <span>Pregunta {progressText}</span>
        </div>
      </div>

      <div className="px-5 py-6 sm:px-8 sm:py-8">
        <h2 className="max-w-3xl text-xl font-bold leading-relaxed tracking-tight text-slate-900 sm:text-2xl">
          {question.question}
        </h2>
        <p className="mt-2 text-sm text-slate-500">Seleccioná una opción y verificá tu respuesta.</p>

        <fieldset className="mt-6 space-y-3" disabled={verified}>
          <legend className="sr-only">Opciones de respuesta</legend>
          {question.options.map((option, index) => {
            const isSelected = selectedOptionId === option.id
            const isCorrect = option.id === question.correctOptionId
            const showCorrect = verified && isCorrect
            const showIncorrect = verified && isSelected && !isCorrect

            let optionStyle = 'border-slate-200 bg-white hover:border-blue-300 hover:bg-blue-50/40'
            if (isSelected && !verified) optionStyle = 'border-blue-500 bg-blue-50 ring-2 ring-blue-100'
            else if (showCorrect) optionStyle = 'border-emerald-300 bg-emerald-50'
            else if (showIncorrect) optionStyle = 'border-rose-300 bg-rose-50'
            else if (verified) optionStyle = 'border-slate-100 bg-slate-50/60 opacity-70'

            return (
              <button
                type="button"
                key={option.id}
                onClick={() => onSelectOption(option.id)}
                aria-pressed={isSelected}
                className={`focus-ring group flex w-full items-start gap-3 rounded-2xl border px-4 py-4 text-left transition-all duration-150 sm:gap-4 sm:px-5 ${optionStyle}`}
              >
                <span className={`mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-xl text-xs font-extrabold uppercase transition ${
                  showCorrect ? 'bg-emerald-600 text-white'
                    : showIncorrect ? 'bg-rose-600 text-white'
                      : isSelected ? 'bg-blue-600 text-white'
                        : 'bg-slate-100 text-slate-500 group-hover:bg-blue-100 group-hover:text-blue-700'
                }`}>
                  {showCorrect ? <Icon name="check" className="h-4 w-4" /> : String.fromCharCode(65 + index)}
                </span>
                <span className="min-w-0 flex-1 pt-1 text-sm leading-6 text-slate-700 sm:text-[15px]">{option.text}</span>
                {isSelected && !verified && <span className="mt-2 h-2.5 w-2.5 shrink-0 rounded-full bg-blue-600" />}
                {showIncorrect && <span className="mt-1 text-xs font-bold text-rose-600">Tu elección</span>}
              </button>
            )
          })}
        </fieldset>

        {verified && (
          <div className={`mt-6 rounded-2xl border p-4 sm:p-5 ${answer?.isCorrect ? 'border-emerald-200 bg-emerald-50/80' : 'border-amber-200 bg-amber-50/80'}`}>
            <div className="flex items-start gap-3">
              <div className={`mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-xl ${answer?.isCorrect ? 'bg-emerald-600 text-white' : 'bg-amber-500 text-white'}`}>
                {answer?.isCorrect ? <Icon name="check" className="h-4 w-4" /> : <Icon name="spark" className="h-4 w-4" />}
              </div>
              <div>
                <p className={`text-sm font-bold ${answer?.isCorrect ? 'text-emerald-900' : 'text-amber-900'}`}>
                  {answer?.isCorrect ? '¡Respuesta correcta!' : 'No es la opción correcta'}
                </p>
                {!answer?.isCorrect && correctOption && (
                  <p className="mt-1 text-sm leading-6 text-amber-900">La respuesta correcta es: <strong>{correctOption.text}</strong></p>
                )}
                <p className="mt-2 text-sm leading-6 text-slate-700">{question.explanation}</p>
              </div>
            </div>
          </div>
        )}

        <div className="mt-7 flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs leading-5 text-slate-400">
            {verified ? 'Tu resultado quedó guardado en este dispositivo.' : 'El progreso se guarda automáticamente en tu navegador.'}
          </p>
          {!verified ? (
            <button
              type="button"
              onClick={onVerify}
              disabled={!selectedOptionId}
              className="focus-ring inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-slate-900 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-slate-900/15 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:shadow-none"
            >
              Verificar respuesta
              <Icon name="check" className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onNext}
              className="focus-ring inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700"
            >
              Siguiente pregunta
              <Icon name="arrow" className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </main>
  )
}
