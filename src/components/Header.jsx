import { Icon } from './Icon.jsx'

export function Header({ onReset }) {
  return (
    <header className="mb-7 flex flex-wrap items-center justify-between gap-4 sm:mb-10">
      <div className="flex items-center gap-3">
        <div className="grid h-11 w-11 place-items-center rounded-2xl bg-slate-900 text-sky-300 shadow-lg shadow-slate-900/15">
          <Icon name="atom" className="h-7 w-7" />
        </div>
        <div>
          <p className="text-sm font-bold tracking-tight text-slate-900">Física II</p>
          <p className="text-xs text-slate-500">Práctica por programa de examen · Serway & Jewett</p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <div className="hidden items-center gap-2 rounded-full border border-slate-200/80 bg-white/75 px-3 py-2 text-xs font-medium text-slate-500 shadow-sm sm:flex">
          <span className="h-2 w-2 rounded-full bg-emerald-500" />
          Progreso guardado en este dispositivo
        </div>
        <button
          type="button"
          onClick={onReset}
          className="focus-ring inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-600 shadow-sm transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900"
        >
          <Icon name="refresh" className="h-4 w-4" />
          Reiniciar
        </button>
      </div>
    </header>
  )
}
