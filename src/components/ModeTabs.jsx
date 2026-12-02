const MODES = [
  { id: 'random', label: 'Aleatorio' },
  { id: 'focused', label: 'Unidad / tema' },
  { id: 'errors', label: 'Errores' },
]

export function ModeTabs({ mode, onChange, errorCount }) {
  return (
    <div className="flex flex-wrap gap-2" role="tablist" aria-label="Modo de práctica">
      {MODES.map((item) => {
        const active = mode === item.id
        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(item.id)}
            className={`focus-ring rounded-full px-4 py-2 text-sm font-semibold transition ${
              active
                ? 'bg-slate-900 text-white shadow-sm'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            {item.label}
            {item.id === 'errors' ? ` (${errorCount})` : ''}
          </button>
        )
      })}
    </div>
  )
}
