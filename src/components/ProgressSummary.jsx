export function ProgressSummary({ breakdown, stats }) {
  const cards = [
    { label: 'Disponibles', value: breakdown.total },
    { label: 'Propias', value: breakdown.own },
    { label: 'Integradoras', value: breakdown.integrative },
    { label: 'Respondidas', value: stats.answered },
    { label: 'Pendientes', value: stats.pending },
    { label: 'Aciertos', value: `${stats.percentage}%` },
  ]
  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white/80 p-4 shadow-sm shadow-slate-200/40 sm:p-5">
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-600">Resumen</p>
      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
        {cards.map((card) => (
          <div key={card.label} className="rounded-xl bg-slate-50 px-3 py-3 text-center">
            <p className="text-lg font-extrabold tracking-tight text-slate-900 tabular-nums">{card.value}</p>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">{card.label}</p>
          </div>
        ))}
      </div>
    </section>
  )
}
