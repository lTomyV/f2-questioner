import { Icon } from './Icon.jsx'

export function ResetDialog({ open, onCancel, onConfirm }) {
  if (!open) return null
  return (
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
        <h2 id="reset-title" className="text-lg font-bold text-slate-900">¿Reiniciar todo el progreso?</h2>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          Se borrarán sesiones, respuestas, historial de errores y configuración guardada en este navegador. Esta acción no se puede deshacer.
        </p>
        <div className="mt-6 flex gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="focus-ring flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="focus-ring flex-1 rounded-xl bg-slate-900 px-4 py-3 text-sm font-bold text-white transition hover:bg-rose-700"
          >
            Sí, reiniciar
          </button>
        </div>
      </div>
    </div>
  )
}
