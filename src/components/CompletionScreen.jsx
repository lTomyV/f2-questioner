import { Icon } from './Icon.jsx'

function ResultStat({ label, value }) {
  return (
    <div className="rounded-2xl bg-slate-50 px-3 py-4">
      <p className="text-2xl font-extrabold tracking-tight text-slate-900 tabular-nums">{value}</p>
      <p className="mt-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">{label}</p>
    </div>
  )
}

export function CompletionScreen({ stats, errorCount, onNewRound, onReviewErrors }) {
  const percentage = stats.total > 0 ? Math.round((stats.correct / stats.total) * 100) : 0
  return (
    <main className="rounded-[1.75rem] border border-slate-200/80 bg-white px-6 py-12 text-center shadow-xl shadow-slate-300/35 sm:px-10">
      <div className="mx-auto grid h-16 w-16 place-items-center rounded-3xl bg-emerald-100 text-emerald-700">
        <Icon name="bookmark" className="h-8 w-8" />
      </div>
      <p className="mt-6 text-xs font-bold uppercase tracking-[0.18em] text-emerald-700">Ronda completada</p>
      <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-950">¡Terminaste esta ronda!</h2>
      <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-slate-600">
        Ya respondiste las {stats.total} preguntas de esta configuración. Podés iniciar una nueva ronda o repasar errores.
      </p>

      <div className="mx-auto mt-8 grid max-w-sm grid-cols-2 gap-3 sm:grid-cols-4">
        <ResultStat label="Total" value={stats.total} />
        <ResultStat label="Correctas" value={stats.correct} />
        <ResultStat label="Incorrectas" value={stats.incorrect} />
        <ResultStat label="Precisión" value={`${percentage}%`} />
      </div>

      <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
        <button
          type="button"
          onClick={onNewRound}
          className="focus-ring inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-slate-900 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-slate-900/15 transition hover:bg-blue-700"
        >
          <Icon name="refresh" className="h-4 w-4" />
          Nueva ronda
        </button>
        {errorCount > 0 && (
          <button
            type="button"
            onClick={onReviewErrors}
            className="focus-ring inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-6 py-3 text-sm font-bold text-rose-700 transition hover:bg-rose-100"
          >
            Repasar errores ({errorCount})
          </button>
        )}
      </div>
    </main>
  )
}
