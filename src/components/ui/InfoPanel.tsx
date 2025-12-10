import { useRef, useState, useEffect } from 'react'
import { useSimulatorStore } from '../../store/simulatorStore'
import { Activity, Zap, MapPin, GripHorizontal, X } from 'lucide-react'

export function InfoPanel() {
    const nodes = useSimulatorStore(state => state.nodes)
    const selectedNodeId = useSimulatorStore(state => state.selectedNodeId)
    const selectNode = useSimulatorStore(state => state.selectNode)

    const selectedNode = nodes.find(n => n.id === selectedNodeId)

    const [position, setPosition] = useState({ x: 20, y: 100 }) // Right side offset
    const [isDragging, setIsDragging] = useState(false)
    const dragOffset = useRef({ x: 0, y: 0 })

    useEffect(() => {
        const handleMouseMove = (e: MouseEvent) => {
            if (isDragging) {
                setPosition({
                    x: window.innerWidth - e.clientX - dragOffset.current.x,
                    y: e.clientY - dragOffset.current.y
                })
            }
        }

        const handleMouseUp = () => setIsDragging(false)

        if (isDragging) {
            window.addEventListener('mousemove', handleMouseMove)
            window.addEventListener('mouseup', handleMouseUp)
        }

        return () => {
            window.removeEventListener('mousemove', handleMouseMove)
            window.removeEventListener('mouseup', handleMouseUp)
        }
    }, [isDragging])

    const startDrag = (e: React.MouseEvent) => {
        setIsDragging(true)
        const rect = (e.currentTarget.parentElement as HTMLElement).getBoundingClientRect()
        dragOffset.current = {
            x: window.innerWidth - e.clientX - rect.right, // Calculate offset from right
            y: e.clientY - rect.top
        }
    }

    if (!selectedNode) return null

    return (
        <div
            className="absolute w-80 pointer-events-auto select-none z-50 font-mono"
            style={{ right: position.x, top: position.y }}
        >
            <div className="bg-black/90 backdrop-blur-md border border-white/20 rounded-lg p-4 shadow-2xl">

                {/* Header / Drag Handle */}
                <div
                    className="flex items-center justify-between mb-4 border-b border-white/10 pb-2 cursor-grab active:cursor-grabbing"
                    onMouseDown={startDrag}
                >
                    <div className="flex items-center gap-2">
                        <MapPin size={16} className="text-cyan-400" />
                        <h3 className="text-sm font-bold text-white uppercase tracking-widest">
                            Node Inspector
                        </h3>
                    </div>
                    <div className="flex items-center gap-2">
                        <GripHorizontal size={16} className="text-white/30" />
                        <button
                            onClick={(e) => { e.stopPropagation(); selectNode(null); }}
                            className="text-white/30 hover:text-white"
                        >
                            <X size={16} />
                        </button>
                    </div>
                </div>

                <div className="space-y-4">
                    <div className="flex justify-between items-baseline">
                        <div>
                            <div className="text-[10px] text-white/50 uppercase mb-1">Facility Name</div>
                            <div className="text-lg font-bold text-white leading-none">{selectedNode.name}</div>
                        </div>
                        <div className="text-[10px] text-white/40 font-mono">{selectedNode.id}</div>
                    </div>

                    <div className="space-y-2">
                        {selectedNode.resources.map((res, i) => (
                            <div key={i} className="bg-white/5 p-2 rounded border border-white/5">
                                <div className="flex justify-between items-center mb-1">
                                    <div className="flex items-center gap-1 text-[10px] text-white/50 uppercase">
                                        {res.type === 'energy' && <Zap size={10} />}
                                        {res.type === 'water' && <Activity size={10} className="text-blue-400" />}
                                        {res.type === 'materials' && <Activity size={10} className="text-amber-400" />}
                                        {res.type.toUpperCase()}
                                    </div>
                                    <div className="text-[10px] font-mono text-white/30">Lvl {i + 1}</div>
                                </div>
                                <div className="flex justify-between items-end">
                                    <div>
                                        <div className="text-[9px] text-white/30 uppercase">Output</div>
                                        <div className="text-cyan-400 font-bold">{res.output.toLocaleString()}</div>
                                    </div>
                                    <div className="text-right">
                                        <div className="text-[9px] text-white/30 uppercase">Demand</div>
                                        <div className="text-red-400 font-bold">{res.demand.toLocaleString()}</div>
                                    </div>
                                </div>
                                <div className="mt-2 pt-2 border-t border-white/5">
                                    <div className="text-[9px] text-white/30 uppercase mb-1">Current Load</div>
                                    <div className="flex items-center gap-2">
                                        <div className="text-green-400 font-bold">{res.currentLoad.toLocaleString()}</div>
                                        <div className="flex-1 bg-white/5 h-1 rounded-full overflow-hidden">
                                            <div
                                                className="h-full bg-green-500"
                                                style={{
                                                    width: `${Math.min(100, (res.currentLoad / Math.max(res.output, res.demand, 1)) * 100)}%`
                                                }}
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="bg-cyan-900/10 p-3 rounded border border-cyan-500/20 text-[10px] text-cyan-200/70 leading-relaxed">
                        <strong className="text-cyan-400 block mb-1">STRATEGIC ANALYSIS</strong>
                        Resource inventory specific to {selectedNode.type}.
                    </div>
                </div>
            </div>
        </div>
    )
}
