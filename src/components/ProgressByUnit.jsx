export function ProgressByUnit({ unitProgress }) {
  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white/80 p-4 shadow-sm shadow-slate-200/40 sm:p-5">
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-600">Progreso por unidad</p>
      <div className="mt-3 space-y-3">
        {unitProgress.map((unit) => (
          <details key={unit.unitId} className="rounded-xl border border-slate-100 bg-slate-50/60 p-3">
            <summary className="cursor-pointer list-none">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-slate-800">{unit.shortTitle}: {unit.title}</p>
                  <p className="text-xs text-slate-500">{unit.answered}/{unit.total} respondidas · {unit.correct} correctas</p>
                </div>
                <span className="text-xs font-bold text-slate-500 tabular-nums">{unit.percentage}%</span>
              </div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-200">
                <div className="h-full rounded-full bg-gradient-to-r from-blue-600 to-cyan-400" style={{ width: `${unit.percentage}%` }} />
              </div>
            </summary>
            <div className="mt-3 space-y-2">
              {unit.topics.map((topic) => (
                <div key={topic.topicId}>
                  <div className="flex items-center justify-between text-xs text-slate-600">
                    <span>{topic.title}</span>
                    <span className="tabular-nums">{topic.answered}/{topic.total}</span>
                  </div>
                  <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-200">
                    <div className="h-full rounded-full bg-blue-500" style={{ width: `${topic.percentage}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </details>
        ))}
      </div>
    </section>
  )
}
