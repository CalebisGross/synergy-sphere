import { useSimulatorStore } from '../../store/simulatorStore'
import { useLayerStore } from '../../store/layerStore'
import { useEducationStore } from '../../store/educationStore'
import type { LayerId } from '../../store/layerStore'
import { Zap, RotateCcw, Map, Globe, Layers, Heart, Leaf, Activity, Eye, EyeOff, BookOpen } from 'lucide-react'

interface LayerToggleProps {
    id: LayerId
    label: string
    icon: React.ReactNode
    isActive: boolean
    onToggle: () => void
}

function LayerToggle({ label, icon, isActive, onToggle }: LayerToggleProps) {
    return (
        <button
            onClick={onToggle}
            className={`
                flex items-center justify-between gap-2
                px-2 py-1.5 rounded
                text-[10px] font-mono uppercase tracking-wider
                transition-all
                ${isActive
                    ? 'bg-cyan-900/40 text-cyan-400 border border-cyan-700/50'
                    : 'bg-slate-800/50 text-slate-400 border border-slate-700/30 hover:bg-slate-700/50'
                }
            `}
        >
            <span className="flex items-center gap-1.5">
                {icon}
                {label}
            </span>
            {isActive ? <Eye size={10} /> : <EyeOff size={10} />}
        </button>
    )
}

function LayerLegend() {
    const isNeedsActive = useLayerStore(state => state.isLayerActive('human-needs'))
    const isEcologyActive = useLayerStore(state => state.isLayerActive('biomes'))

    if (!isNeedsActive && !isEcologyActive) return null

    return (
        <div className="bg-black/80 p-2 rounded border border-white/10 text-[9px] font-mono">
            {isNeedsActive && (
                <div className="mb-2">
                    <div className="text-cyan-500/70 uppercase mb-1">Needs Satisfaction</div>
                    <div className="flex items-center gap-1">
                        <div className="w-2.5 h-2.5 rounded-full bg-red-500" />
                        <span className="text-red-400">Unmet</span>
                        <div className="flex-1 h-1 bg-gradient-to-r from-red-500 via-yellow-500 to-green-500 rounded mx-1" />
                        <div className="w-2.5 h-2.5 rounded-full bg-green-500" />
                        <span className="text-green-400">Met</span>
                    </div>
                </div>
            )}
            {isEcologyActive && (
                <div>
                    <div className="text-cyan-500/70 uppercase mb-1">Ecological Impact</div>
                    <div className="flex items-center gap-1">
                        <div className="w-2.5 h-2.5 rounded-full bg-green-400" />
                        <span className="text-green-400">Low</span>
                        <div className="flex-1 h-1 bg-gradient-to-r from-green-400 via-orange-400 to-red-500 rounded mx-1" />
                        <div className="w-2.5 h-2.5 rounded-full bg-red-500" />
                        <span className="text-red-400">High</span>
                    </div>
                </div>
            )}
        </div>
    )
}

export function OptimizationControls() {
    const runSolver = useSimulatorStore(state => state.optimizeTopology)
    const resetSim = useSimulatorStore(state => state.resetSimulation)
    const viewMode = useSimulatorStore(state => state.viewMode)
    const setViewMode = useSimulatorStore(state => state.setViewMode)
    const budget = useSimulatorStore(state => state.globalEnergyBudget)

    const toggleLayer = useLayerStore(state => state.toggleLayer)
    const isLayerActive = useLayerStore(state => state.isLayerActive)

    const {
        openAboutPanel,
        showDymaxionInfo,
        hasDismissedDymaxionExplanation,
        triggerContextualQuote
    } = useEducationStore()

    const handleViewModeToggle = () => {
        const newMode = viewMode === 'globe' ? 'map' : 'globe'
        setViewMode(newMode)

        // Show Dymaxion explanation when switching to map (if not dismissed)
        if (newMode === 'map' && !hasDismissedDymaxionExplanation) {
            showDymaxionInfo()
        }

        // Trigger contextual quote
        triggerContextualQuote('view_switch')
    }

    const handleOptimize = () => {
        runSolver()
        triggerContextualQuote('optimization_run')
    }

    return (
        <div className="absolute top-24 right-6 flex flex-col gap-3 pointer-events-auto z-40">
            <div className="flex flex-col gap-3">
                {/* Primary Action */}
                <button
                    onClick={handleOptimize}
                    className="flex items-center gap-2 bg-cyan-500 hover:bg-cyan-400 text-black px-4 py-3 rounded-lg font-bold shadow-lg shadow-cyan-500/20 transition-all active:scale-95 border-b-4 border-cyan-700 active:border-b-0 active:translate-y-1"
                >
                    <Zap size={20} fill="black" />
                    <span>Run Infrastructure Solver</span>
                </button>

                {/* Secondary Actions Row */}
                <div className="flex gap-2">
                    <button
                        onClick={handleViewModeToggle}
                        className="flex-1 flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-700 text-white px-3 py-2 rounded-lg border border-slate-600 transition-all font-mono text-xs uppercase tracking-wider"
                    >
                        {viewMode === 'globe' ? <Map size={14} /> : <Globe size={14} />}
                        {viewMode === 'globe' ? 'Flat Map' : 'Globe'}
                    </button>

                    <button
                        onClick={resetSim}
                        className="flex-1 flex items-center justify-center gap-2 bg-red-900/40 hover:bg-red-900/60 text-red-200 px-3 py-2 rounded-lg border border-red-900/50 transition-all font-mono text-xs uppercase tracking-wider"
                    >
                        <RotateCcw size={14} />
                        Reset
                    </button>
                </div>

                {/* Status Indicator */}
                <div className="bg-black/80 p-2 rounded border border-white/10 text-[10px] font-mono text-cyan-500 text-right">
                    BUDGET: {budget.toLocaleString()} TJ
                </div>

                {/* Layer Controls */}
                <div className="mt-1 pt-3 border-t border-white/10">
                    <div className="text-[9px] uppercase tracking-wider text-cyan-500/70 mb-2 flex items-center gap-1">
                        <Layers size={10} />
                        Visualization Layers
                    </div>

                    <div className="flex flex-col gap-1">
                        <LayerToggle
                            id="energy-grid"
                            label="Energy Grid"
                            icon={<Activity size={12} />}
                            isActive={isLayerActive('energy-grid')}
                            onToggle={() => toggleLayer('energy-grid')}
                        />
                        <LayerToggle
                            id="human-needs"
                            label="Human Needs"
                            icon={<Heart size={12} />}
                            isActive={isLayerActive('human-needs')}
                            onToggle={() => toggleLayer('human-needs')}
                        />
                        <LayerToggle
                            id="biomes"
                            label="Ecology"
                            icon={<Leaf size={12} />}
                            isActive={isLayerActive('biomes')}
                            onToggle={() => toggleLayer('biomes')}
                        />
                    </div>
                </div>

                {/* Legend */}
                <LayerLegend />

                {/* About Fuller Button */}
                <button
                    onClick={openAboutPanel}
                    className="flex items-center justify-center gap-2 bg-purple-900/40 hover:bg-purple-900/60 text-purple-200 px-3 py-2 rounded-lg border border-purple-900/50 transition-all font-mono text-xs uppercase tracking-wider mt-2"
                >
                    <BookOpen size={14} />
                    About Fuller
                </button>
            </div>
        </div>
    )
}
