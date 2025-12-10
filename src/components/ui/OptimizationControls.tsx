import { useSimulatorStore } from '../../store/simulatorStore'
import { Zap, RotateCcw, Map, Globe } from 'lucide-react'

export function OptimizationControls() {
    const runSolver = useSimulatorStore(state => state.optimizeTopology)
    const resetSim = useSimulatorStore(state => state.resetSimulation)
    const viewMode = useSimulatorStore(state => state.viewMode)
    const setViewMode = useSimulatorStore(state => state.setViewMode)
    const budget = useSimulatorStore(state => state.globalEnergyBudget)

    return (
        <div className="absolute top-24 right-6 flex flex-col gap-3 pointer-events-auto z-40">
            <div className="flex flex-col gap-3">
                {/* Primary Action */}
                <button
                    onClick={runSolver}
                    className="flex items-center gap-2 bg-cyan-500 hover:bg-cyan-400 text-black px-4 py-3 rounded-lg font-bold shadow-lg shadow-cyan-500/20 transition-all active:scale-95 border-b-4 border-cyan-700 active:border-b-0 active:translate-y-1"
                >
                    <Zap size={20} fill="black" />
                    <span>Run Infrastructure Solver</span>
                </button>

                {/* Secondary Actions Row */}
                <div className="flex gap-2">
                    <button
                        onClick={() => setViewMode(viewMode === 'globe' ? 'map' : 'globe')}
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
            </div>
        </div>
    )
}
