import { Icon } from './Icon.jsx'

export function EmptyState({ mode, hasFilters }) {
  const isErrors = mode === 'errors'
  const title = isErrors ? 'No hay errores para repasar' : 'No hay preguntas con estos filtros'
  const description = isErrors
    ? 'No tenés respuestas incorrectas en el conjunto filtrado. Probá cambiar filtros o seguir practicando en otro modo.'
    : hasFilters
      ? 'Ajustá unidades, temas o dificultad para volver a ver preguntas.'
      : 'Seleccioná al menos una unidad y un tema para comenzar.'

  return (
    <main className="rounded-[1.75rem] border border-slate-200/80 bg-white px-6 py-12 text-center shadow-xl shadow-slate-300/35 sm:px-10">
      <div className="mx-auto grid h-16 w-16 place-items-center rounded-3xl bg-slate-100 text-slate-600">
        <Icon name="filter" className="h-8 w-8" />
      </div>
      <h2 className="mt-6 text-2xl font-extrabold tracking-tight text-slate-950">{title}</h2>
      <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-slate-600">{description}</p>
    </main>
  )
}
