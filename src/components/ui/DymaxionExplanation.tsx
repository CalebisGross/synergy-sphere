import { useEducationStore } from '../../store/educationStore'
import { Map, X } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

export function DymaxionExplanation() {
    const { showDymaxionExplanation, dismissDymaxionInfo } = useEducationStore()

    return (
        <AnimatePresence>
            {showDymaxionExplanation && (
                <motion.div
                    initial={{ y: 100, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: 100, opacity: 0 }}
                    transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                    className="fixed bottom-24 left-1/2 -translate-x-1/2 z-50 pointer-events-auto"
                >
                    <div className="bg-cyan-950/95 backdrop-blur-xl border border-cyan-500/30 rounded-lg p-4 max-w-lg shadow-2xl font-mono">
                        <div className="flex items-start gap-3">
                            <Map size={24} className="text-cyan-400 mt-1 flex-shrink-0" />
                            <div className="flex-1">
                                <h3 className="font-bold text-cyan-200 mb-2 uppercase tracking-wider text-sm">
                                    The Dymaxion Map
                                </h3>
                                <p className="text-sm text-white/80 mb-2">
                                    Invented by Buckminster Fuller in 1943, this is the only flat map
                                    that shows Earth without distorting the relative sizes of continents.
                                </p>
                                <p className="text-xs text-white/60">
                                    There is no "right side up" — Fuller designed it to show all nations
                                    as equal parts of one interconnected world.
                                </p>
                            </div>
                            <button
                                onClick={dismissDymaxionInfo}
                                className="text-white/50 hover:text-white transition-colors flex-shrink-0"
                            >
                                <X size={16} />
                            </button>
                        </div>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    )
}
