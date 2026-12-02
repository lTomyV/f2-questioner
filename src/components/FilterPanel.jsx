import { EXAM_BLOCKS, DIFFICULTIES } from '../data/examScope.js'

export function FilterPanel({
  config,
  onToggleUnit,
  onSelectAllUnits,
  onSelectOnlyUnit,
  onToggleTopic,
  onSelectAllTopics,
  onSelectOnlyTopic,
  onSetDifficulty,
  onClearTopics,
}) {
  const selectedUnitIds = new Set(config.unitIds)
  const selectedTopicIds = new Set(config.topicIds)

  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white/80 p-4 shadow-sm shadow-slate-200/40 sm:p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-600">Filtros</p>
          <h2 className="text-lg font-bold text-slate-900">Configurá tu práctica</h2>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={onSelectAllUnits} className="focus-ring rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50">Todas las unidades</button>
          <button type="button" onClick={onSelectAllTopics} className="focus-ring rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50">Todos los temas</button>
          <button type="button" onClick={onClearTopics} className="focus-ring rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50">Ninguno</button>
        </div>
      </div>

      <div className="space-y-5">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Unidades</p>
          <div className="flex flex-wrap gap-2">
            {EXAM_BLOCKS.map((unit) => {
              const active = selectedUnitIds.has(unit.id)
              return (
                <button
                  key={unit.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => config.mode === 'focused' ? onSelectOnlyUnit(unit.id) : onToggleUnit(unit.id)}
                  className={`focus-ring rounded-full px-3 py-2 text-sm font-medium transition ${active ? 'bg-blue-600 text-white' : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'}`}
                  title={config.mode === 'focused' ? `Practicar solo ${unit.shortTitle}` : unit.title}
                >
                  {unit.shortTitle}
                </button>
              )
            })}
          </div>
        </div>

        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Temas</p>
          <div className="space-y-3">
            {EXAM_BLOCKS.filter((u) => selectedUnitIds.has(u.id)).map((unit) => (
              <div key={unit.id} className="rounded-xl border border-slate-100 bg-slate-50/70 p-3">
                <p className="mb-2 text-xs font-bold text-slate-700">{unit.shortTitle}: {unit.title}</p>
                <div className="flex flex-wrap gap-2">
                  {unit.topics.map((topic) => {
                    const active = selectedTopicIds.has(topic.id)
                    return (
                      <button
                        key={topic.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => config.mode === 'focused' ? onSelectOnlyTopic(topic.id) : onToggleTopic(topic.id)}
                        className={`focus-ring rounded-full px-3 py-1.5 text-xs font-medium transition ${active ? 'bg-cyan-600 text-white' : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'}`}
                        title={config.mode === 'focused' ? `Practicar solo ${topic.title}` : topic.title}
                      >
                        {topic.shortTitle}
                      </button>
                    )
                  })}
                </div>
              </div>
            ))}
            {config.unitIds.length === 0 && (
              <p className="text-sm text-slate-500">Seleccioná una unidad para ver sus temas.</p>
            )}
          </div>
        </div>

        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Dificultad</p>
          <div className="flex flex-wrap gap-2">
            <button type="button" aria-pressed={config.difficulty === 'all'} onClick={() => onSetDifficulty('all')} className={`focus-ring rounded-full px-3 py-2 text-sm font-medium transition ${config.difficulty === 'all' ? 'bg-slate-900 text-white' : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'}`}>Todas</button>
            {DIFFICULTIES.map((d) => (
              <button key={d.id} type="button" aria-pressed={config.difficulty === d.id} onClick={() => onSetDifficulty(d.id)} className={`focus-ring rounded-full px-3 py-2 text-sm font-medium transition ${config.difficulty === d.id ? 'bg-slate-900 text-white' : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'}`}>{d.label}</button>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
