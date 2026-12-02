export function StorageBanner({ message }) {
  if (!message) return null
  return (
    <div className="mb-4 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
      <strong className="font-semibold">Aviso de almacenamiento:</strong> {message}. La app seguirá funcionando en memoria.
    </div>
  )
}
