import { useEffect, useState } from 'react'
import { useQuizEngine } from './hooks/useQuizEngine.js'
import { Header } from './components/Header.jsx'
import { StorageBanner } from './components/StorageBanner.jsx'
import { ModeTabs } from './components/ModeTabs.jsx'
import { FilterPanel } from './components/FilterPanel.jsx'
import { ProgressSummary } from './components/ProgressSummary.jsx'
import { ProgressByUnit } from './components/ProgressByUnit.jsx'
import { QuestionCard } from './components/QuestionCard.jsx'
import { CompletionScreen } from './components/CompletionScreen.jsx'
import { EmptyState } from './components/EmptyState.jsx'
import { ResetDialog } from './components/ResetDialog.jsx'
import { Icon } from './components/Icon.jsx'

function App() {
  const [showReset, setShowReset] = useState(false)
  const [showConfig, setShowConfig] = useState(false)

  useEffect(() => {
    if (!showConfig) return undefined
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setShowConfig(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [showConfig])
  const {
    config,
    session,
    currentQuestion,
    filteredQuestions,
    stats,
    globalStats,
    unitProgress,
    errorCount,
    breakdown,
    storageError,
    actions,
  } = useQuizEngine()

  const hasActiveFilters = config.unitIds.length > 0 && config.topicIds.length > 0
  const showCompletion = Boolean(session?.completed && stats.total > 0)
  const showQuestion = Boolean(!showCompletion && currentQuestion && session)
  const showEmpty = !showCompletion && !showQuestion

  return (
    <div className="min-h-screen px-4 py-5 sm:px-6 sm:py-8">
      <div className="mx-auto max-w-6xl">
        <Header onReset={() => setShowReset(true)} />
        <StorageBanner message={storageError} />

        <section className="mb-6 grid gap-4 lg:grid-cols-[1fr_auto] lg:items-end">
          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.19em] text-blue-600">Banco alineado al examen</p>
            <h1 className="max-w-3xl text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
              Practicá Física II por unidad y tema.
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">
              Elegí unidades, temas y dificultad. Tu progreso, historial y errores se guardan en este dispositivo.
            </p>
          </div>
          <div className="flex gap-2 lg:justify-end">
            <StatCard label="Disponibles" value={breakdown.total} />
            <StatCard label="Aciertos" value={globalStats.correct} />
          </div>
        </section>

        <div className="mb-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white/80 px-4 py-3 shadow-sm shadow-slate-200/40 sm:px-5">
            <div className="min-w-0">
              <p className="text-sm font-bold text-slate-900">Práctica actual</p>
              <p className="mt-1 truncate text-xs text-slate-500">
                {labelMode(config.mode)} · {labelDifficulty(config.difficulty)} · {config.topicIds.length} tema{config.topicIds.length === 1 ? '' : 's'} seleccionado{config.topicIds.length === 1 ? '' : 's'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowConfig(true)}
              className="focus-ring inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
              aria-haspopup="dialog"
              aria-expanded={showConfig}
              aria-controls="practice-config"
            >
              <Icon name="filter" className="h-4 w-4 text-blue-600" />
              Configuración
            </button>
          </div>
          <ProgressSummary breakdown={breakdown} stats={stats} />
        </div>

        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
          <div className="space-y-6">
            {showQuestion && (
              <QuestionCard
                question={currentQuestion}
                session={session}
                stats={stats}
                onSelectOption={actions.selectOption}
                onVerify={actions.verify}
                onNext={actions.next}
              />
            )}

            {showCompletion && (
              <CompletionScreen
                stats={stats}
                errorCount={errorCount}
                onNewRound={actions.newRound}
                onReviewErrors={() => actions.setMode('errors')}
              />
            )}

            {showEmpty && <EmptyState mode={config.mode} hasFilters={hasActiveFilters} />}
          </div>

          <aside className="space-y-6">
            <ProgressByUnit unitProgress={unitProgress} />
            <section className="rounded-2xl border border-slate-200/80 bg-white/80 p-4 shadow-sm shadow-slate-200/40 sm:p-5">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-600">Sesión actual</p>
              <div className="mt-3 space-y-2 text-sm text-slate-600">
                <div className="flex justify-between"><span>Modo</span><span className="font-semibold text-slate-800">{labelMode(config.mode)}</span></div>
                <div className="flex justify-between"><span>Dificultad</span><span className="font-semibold text-slate-800">{labelDifficulty(config.difficulty)}</span></div>
                <div className="flex justify-between"><span>Respondidas</span><span className="font-semibold text-slate-800">{stats.answered}/{stats.total}</span></div>
                <div className="flex justify-between"><span>Correctas</span><span className="font-semibold text-slate-800">{stats.correct}</span></div>
                <div className="flex justify-between"><span>Errores guardados</span><span className="font-semibold text-slate-800">{errorCount}</span></div>
              </div>
              <div className="mt-4 flex gap-2">
                <button
                  type="button"
                  onClick={actions.restartRound}
                  className="focus-ring flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
                >
                  Reiniciar ronda
                </button>
                <button
                  type="button"
                  onClick={actions.newRound}
                  className="focus-ring flex-1 rounded-xl bg-slate-900 px-3 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
                >
                  Nueva ronda
                </button>
              </div>
            </section>
          </aside>
        </div>

        <footer className="mt-6 flex flex-col items-center justify-between gap-2 pb-3 text-center text-[11px] text-slate-400 sm:flex-row sm:text-left">
          <span>Física II · Práctica alineada al programa de examen</span>
          <span>El progreso se almacena localmente; no se envían respuestas a ningún servidor.</span>
        </footer>
      </div>

      {showConfig && (
        <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="Configuración de práctica">
          <button
            type="button"
            className="absolute inset-0 bg-slate-950/35 backdrop-blur-[1px]"
            aria-label="Cerrar configuración"
            onClick={() => setShowConfig(false)}
          />
          <aside
            id="practice-config"
            className="absolute inset-y-0 right-0 flex w-full max-w-xl flex-col border-l border-slate-200 bg-[#f5f7fb] shadow-2xl"
          >
            <div className="flex items-center justify-between gap-3 border-b border-slate-200/80 bg-white/90 px-4 py-4 sm:px-5">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-600">Configuración</p>
                <h2 className="text-lg font-bold text-slate-900">Práctica</h2>
              </div>
              <button
                type="button"
                onClick={() => setShowConfig(false)}
                className="focus-ring inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50"
              >
                <Icon name="x" className="h-4 w-4" />
                Cerrar
              </button>
            </div>
            <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-5">
              <ModeTabs mode={config.mode} onChange={actions.setMode} errorCount={errorCount} />
              <FilterPanel
                config={config}
                onToggleUnit={actions.toggleUnit}
                onSelectAllUnits={actions.selectAllUnits}
                onSelectOnlyUnit={actions.selectOnlyUnit}
                onToggleTopic={actions.toggleTopic}
                onSelectAllTopics={actions.selectAllTopics}
                onSelectOnlyTopic={actions.selectOnlyTopic}
                onSetDifficulty={actions.setDifficulty}
                onClearTopics={actions.clearTopics}
              />
            </div>
          </aside>
        </div>
      )}

      <ResetDialog
        open={showReset}
        onCancel={() => setShowReset(false)}
        onConfirm={() => {
          actions.resetAll()
          setShowReset(false)
        }}
      />
    </div>
  )
}

function StatCard({ label, value }) {
  return (
    <div className="min-w-[5.2rem] rounded-2xl border border-slate-200/80 bg-white px-3 py-2.5 text-center shadow-sm sm:min-w-[6rem]">
      <p className="text-lg font-extrabold leading-5 tracking-tight text-slate-900 tabular-nums">{value}</p>
      <p className="mt-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">{label}</p>
    </div>
  )
}

function labelMode(mode) {
  if (mode === 'focused') return 'Unidad / tema'
  if (mode === 'errors') return 'Errores'
  return 'Aleatorio'
}

function labelDifficulty(difficulty) {
  if (difficulty === 'facil') return 'Fácil'
  if (difficulty === 'media') return 'Media'
  if (difficulty === 'dificil') return 'Difícil'
  return 'Todas'
}

export default App
