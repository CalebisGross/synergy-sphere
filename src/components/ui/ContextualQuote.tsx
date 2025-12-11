import { useEffect } from 'react'
import { useEducationStore } from '../../store/educationStore'
import { Quote, X } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

export function ContextualQuote() {
    const { currentQuote, dismissQuote } = useEducationStore()

    // Auto-dismiss after 8 seconds
    useEffect(() => {
        if (currentQuote) {
            const timer = setTimeout(dismissQuote, 8000)
            return () => clearTimeout(timer)
        }
    }, [currentQuote, dismissQuote])

    return (
        <AnimatePresence>
            {currentQuote && (
                <motion.div
                    initial={{ x: 100, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    exit={{ x: 100, opacity: 0 }}
                    transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                    className="fixed top-32 right-6 z-30 pointer-events-auto max-w-sm"
                >
                    <div className="bg-purple-950/90 backdrop-blur-xl border border-purple-500/30 rounded-lg p-4 shadow-2xl font-mono">
                        <div className="flex items-start gap-3">
                            <Quote size={20} className="text-purple-400 mt-1 flex-shrink-0" />
                            <div className="flex-1">
                                <p className="text-sm text-white/90 italic mb-2">
                                    "{currentQuote.text}"
                                </p>
                                <p className="text-xs text-purple-300">
                                    — R. Buckminster Fuller
                                </p>
                                <p className="text-[10px] text-white/40 mt-1">
                                    {currentQuote.source}
                                </p>
                            </div>
                            <button
                                onClick={dismissQuote}
                                className="text-white/50 hover:text-white transition-colors flex-shrink-0"
                            >
                                <X size={14} />
                            </button>
                        </div>

                        {/* Progress bar for auto-dismiss */}
                        <motion.div
                            initial={{ scaleX: 1 }}
                            animate={{ scaleX: 0 }}
                            transition={{ duration: 8, ease: 'linear' }}
                            className="h-0.5 bg-purple-400/50 mt-3 origin-left rounded-full"
                        />
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    )
}
