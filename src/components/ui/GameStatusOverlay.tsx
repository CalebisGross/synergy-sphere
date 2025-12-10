import { useScenarioStore } from '../../store/scenarioStore'
import { useSimulatorStore } from '../../store/simulatorStore'
import { useGameStore } from '../../store/gameStore'
import { Trophy, AlertTriangle, RotateCcw } from 'lucide-react'

export function GameStatusOverlay() {
    const { gameStatus, activeScenario, startScenario } = useScenarioStore()
    const resetSimulation = useSimulatorStore(state => state.resetSimulation)
    const globalStats = useGameStore(state => state.globalStats)

    if (gameStatus === 'playing') return null

    const isVictory = gameStatus === 'won'

    const handlePlayAgain = () => {
        resetSimulation()
        if (activeScenario) {
            startScenario(activeScenario.id)
        }
    }

    return (
        <div className="fixed inset-0 z-[60] flex items-center justify-center backdrop-blur-xl bg-black/90 pointer-events-auto">
            <div className={`
                relative p-12 rounded-2xl border-2
                ${isVictory
                    ? 'bg-gradient-to-br from-green-950/90 to-emerald-900/80 border-green-400'
                    : 'bg-gradient-to-br from-red-950/90 to-rose-900/80 border-red-400'
                }
                backdrop-blur-xl shadow-2xl max-w-2xl w-full mx-4
            `}>

                {/* Icon */}
                <div className="flex justify-center mb-6">
                    {isVictory ? (
                        <Trophy size={80} className="text-green-400" strokeWidth={1.5} />
                    ) : (
                        <AlertTriangle size={80} className="text-red-400" strokeWidth={1.5} />
                    )}
                </div>

                {/* Title */}
                <h1 className={`
                    text-6xl font-mono font-bold text-center mb-4 uppercase tracking-wider
                    ${isVictory ? 'text-green-300' : 'text-red-300'}
                `}>
                    {isVictory ? 'Victory!' : 'Defeat'}
                </h1>

                {/* Subtitle */}
                <div className="text-center text-white/70 font-mono text-sm uppercase tracking-widest mb-8">
                    {activeScenario?.title || 'Mission Complete'}
                </div>

                {/* Stats Section */}
                <div className="bg-black/60 rounded-lg border border-white/20 p-6 mb-8">
                    <div className="text-xs uppercase tracking-wider text-white/50 mb-4 font-mono text-center">
                        Final Statistics
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <StatDisplay
                            label="Energy Access"
                            value={`${globalStats.energyAccess.toFixed(1)}%`}
                            highlight={isVictory && globalStats.energyAccess >= 90}
                        />
                        <StatDisplay
                            label="Water Access"
                            value={`${globalStats.waterAccess.toFixed(1)}%`}
                            highlight={false}
                        />
                        <StatDisplay
                            label="Materials Access"
                            value={`${globalStats.materialsAccess.toFixed(1)}%`}
                            highlight={false}
                        />
                        <StatDisplay
                            label="Ecological Stress"
                            value={`${globalStats.ecologicalStress.toFixed(1)}%`}
                            highlight={!isVictory && globalStats.ecologicalStress >= 95}
                            danger={globalStats.ecologicalStress >= 95}
                        />
                        <StatDisplay
                            label="Humanity Served"
                            value={`${globalStats.humanityServed.toFixed(1)}%`}
                            highlight={false}
                        />
                        <StatDisplay
                            label="Ephemeraization Index"
                            value={globalStats.ephemeralizationIndex.toFixed(3)}
                            highlight={false}
                        />
                    </div>

                    {/* Objective Status */}
                    {activeScenario && (
                        <div className={`
                            mt-6 p-4 rounded border text-sm font-mono
                            ${isVictory
                                ? 'bg-green-950/50 border-green-500/30 text-green-200'
                                : 'bg-red-950/50 border-red-500/30 text-red-200'
                            }
                        `}>
                            <div className="text-xs uppercase tracking-wider opacity-70 mb-2">
                                Objective
                            </div>
                            <div>{activeScenario.objective}</div>
                            {!isVictory && (
                                <div className="mt-3 pt-3 border-t border-red-500/20 text-xs">
                                    <span className="opacity-70">Failure Condition: </span>
                                    Ecological Stress exceeded 95% threshold
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* Action Button */}
                <button
                    onClick={handlePlayAgain}
                    className={`
                        w-full flex items-center justify-center gap-3 px-6 py-4 rounded-lg font-bold font-mono uppercase tracking-wider
                        transition-all active:scale-95 shadow-lg
                        ${isVictory
                            ? 'bg-green-500 hover:bg-green-400 text-black border-b-4 border-green-700 active:border-b-0 active:translate-y-1 shadow-green-500/20'
                            : 'bg-red-500 hover:bg-red-400 text-black border-b-4 border-red-700 active:border-b-0 active:translate-y-1 shadow-red-500/20'
                        }
                    `}
                >
                    <RotateCcw size={20} />
                    <span>{isVictory ? 'Play Again' : 'Try Again'}</span>
                </button>
            </div>
        </div>
    )
}

function StatDisplay({
    label,
    value,
    highlight = false,
    danger = false
}: {
    label: string
    value: string
    highlight?: boolean
    danger?: boolean
}) {
    return (
        <div className={`
            p-3 rounded border
            ${highlight
                ? danger
                    ? 'bg-red-500/20 border-red-400/50'
                    : 'bg-green-500/20 border-green-400/50'
                : 'bg-white/5 border-white/10'
            }
        `}>
            <div className="text-[10px] uppercase tracking-wider text-white/50 mb-1 font-mono">
                {label}
            </div>
            <div className={`
                text-xl font-bold font-mono
                ${highlight
                    ? danger
                        ? 'text-red-300'
                        : 'text-green-300'
                    : 'text-white'
                }
            `}>
                {value}
            </div>
        </div>
    )
}
