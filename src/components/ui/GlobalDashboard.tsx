import { useSimulatorStore } from '../../store/simulatorStore'
import { useGameStore } from '../../store/gameStore'
import { Activity, Battery, Cpu, TrendingUp, Users, Sparkles, Info } from 'lucide-react'
import { Tooltip } from './Tooltip'

const METRIC_EXPLANATIONS: Record<string, { title: string; explanation: string; fullerConnection: string }> = {
    'Joules Reserves': {
        title: 'Energy Budget',
        explanation: 'The total energy available for building infrastructure. Each connection costs energy based on distance.',
        fullerConnection: 'Fuller calculated that solar energy alone could power all of humanity many times over.'
    },
    'System Efficiency': {
        title: 'Grid Efficiency',
        explanation: 'How much energy reaches its destination. Longer connections lose more energy in transmission.',
        fullerConnection: "Efficiency was central to Fuller's \"doing more with less\" philosophy."
    },
    'Active Topologies': {
        title: 'Network Connections',
        explanation: 'The number of links in your global infrastructure network.',
        fullerConnection: 'Fuller envisioned a global energy grid connecting all continents.'
    },
    'Humanity Served': {
        title: '% of Humanity Served',
        explanation: "The percentage of world population with access to energy, water, and materials. Fuller's goal: 100%.",
        fullerConnection: '"Make the world work, for 100% of humanity, in the shortest possible time."'
    },
    'Ephemeralization': {
        title: 'Ephemeralization Index',
        explanation: 'Ratio of resources delivered to resources consumed. Higher = doing more with less.',
        fullerConnection: 'Fuller coined this term for technology\'s ability to do "more and more with less and less."'
    }
}

export function GlobalDashboard() {
    const budget = useSimulatorStore(state => state.globalEnergyBudget)
    const efficiency = useSimulatorStore(state => state.globalEfficiency)
    const linkCount = useSimulatorStore(state => state.links.length)
    const ephemeralizationIndex = useSimulatorStore(state => state.ephemeralizationIndex)
    const humanityServed = useGameStore(state => state.globalStats.humanityServed)

    return (
        <div className="absolute top-0 left-0 w-full p-6 pointer-events-none flex justify-between items-start z-10 font-mono select-none">

            {/* Simulation Header */}
            <div>
                <div className="flex items-center gap-2 mb-1">
                    <Cpu size={24} className="text-cyan-500" />
                    <h1 className="text-2xl font-bold tracking-tighter text-cyan-100 uppercase">
                        World Logistics Engine
                    </h1>
                </div>
                <div className="text-[10px] text-cyan-500/50 uppercase tracking-[0.3em]">
                    Dymaxion Systems // v4.1 Build
                </div>
            </div>

            {/* Analytical Panel */}
            <div className="flex gap-1 bg-black/90 border border-white/10 p-1 rounded-lg backdrop-blur-xl">

                <MetricCell
                    label="Joules Reserves"
                    value={budget.toLocaleString()}
                    unit="TJ"
                    icon={<Battery size={14} className="text-yellow-400" />}
                    color="text-yellow-100"
                />

                <div className="w-px bg-white/10 mx-2" />

                <MetricCell
                    label="System Efficiency"
                    value={(efficiency * 100).toFixed(2)}
                    unit="%"
                    icon={<Activity size={14} className="text-green-400" />}
                    color="text-green-100"
                />

                <div className="w-px bg-white/10 mx-2" />

                <MetricCell
                    label="Active Topologies"
                    value={linkCount.toString()}
                    unit="LINKS"
                    icon={<TrendingUp size={14} className="text-blue-400" />}
                    color="text-blue-100"
                />

                <div className="w-px bg-white/10 mx-2" />

                <MetricCell
                    label="Humanity Served"
                    value={humanityServed.toFixed(1)}
                    unit="%"
                    icon={<Users size={14} className="text-purple-400" />}
                    color="text-purple-100"
                />

                <div className="w-px bg-white/10 mx-2" />

                <MetricCell
                    label="Ephemeralization"
                    value={ephemeralizationIndex.toFixed(2)}
                    unit="x"
                    icon={<Sparkles size={14} className="text-cyan-400" />}
                    color="text-cyan-100"
                />

            </div>
        </div>
    )
}

interface MetricCellProps {
    label: string
    value: string
    unit: string
    icon: React.ReactNode
    color: string
}

function MetricCell({ label, value, unit, icon, color }: MetricCellProps) {
    const explanation = METRIC_EXPLANATIONS[label as keyof typeof METRIC_EXPLANATIONS]

    return (
        <Tooltip
            content={
                explanation ? (
                    <div>
                        <div className="font-bold text-white mb-1">{explanation.title}</div>
                        <div className="text-white/80 mb-2">{explanation.explanation}</div>
                        <div className="text-cyan-300/80 italic text-[10px] border-t border-white/10 pt-2">
                            {explanation.fullerConnection}
                        </div>
                    </div>
                ) : null
            }
        >
            <div className="px-4 py-2 min-w-[140px] cursor-help pointer-events-auto">
                <div className="flex justify-between items-center mb-1 opacity-70">
                    <span className="text-[9px] uppercase tracking-wider flex items-center gap-1">
                        {label}
                        {explanation && <Info size={8} className="opacity-50" />}
                    </span>
                    {icon}
                </div>
                <div className={`text-xl font-bold ${color} flex items-baseline gap-1`}>
                    {value}
                    <span className="text-[10px] opacity-50 font-normal">{unit}</span>
                </div>
                {/* Sparkline placeholder */}
                <div className="h-0.5 w-full bg-white/5 mt-2 overflow-hidden flex items-end gap-0.5 opacity-50">
                    {[...Array(10)].map((_, i) => (
                        <div key={i} className="w-1 bg-current" style={{ height: `${Math.random() * 100}%` }} />
                    ))}
                </div>
            </div>
        </Tooltip>
    )
}
