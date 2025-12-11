import { useState } from 'react'
import { useEducationStore } from '../../store/educationStore'
import { Globe, Users, Map, Sparkles, Play, ChevronLeft, ChevronRight, X } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

interface Slide {
    icon: React.ReactNode
    title: string
    subtitle: string
    content: string[]
}

const SLIDES: Slide[] = [
    {
        icon: <Globe size={64} className="text-cyan-400" strokeWidth={1.5} />,
        title: "The World Game",
        subtitle: "An Alternative to War Games",
        content: [
            "In 1969, Buckminster Fuller proposed a radical idea: instead of military war games that simulate destruction, what if we played games that simulate global cooperation?",
            "The World Game asks: How do we make the world work for 100% of humanity without ecological damage or disadvantaging anyone?"
        ]
    },
    {
        icon: <Users size={64} className="text-purple-400" strokeWidth={1.5} />,
        title: "100% of Humanity",
        subtitle: "Fuller's Audacious Goal",
        content: [
            "Fuller believed that for the first time in history, we have enough resources, technology, and knowledge to provide for every human being on Earth.",
            "The challenge isn't scarcity—it's distribution. The problem isn't a lack of resources, but a lack of coordination and political will."
        ]
    },
    {
        icon: <Map size={64} className="text-green-400" strokeWidth={1.5} />,
        title: "The Dymaxion Map",
        subtitle: "Fuller's Invention (1943)",
        content: [
            "Fuller invented this unique map projection to show Earth as one interconnected island in one ocean—no political \"right side up.\"",
            "Unlike other maps, it shows the true relative sizes of continents without distortion. All nations appear equal, as they are."
        ]
    },
    {
        icon: <Sparkles size={64} className="text-yellow-400" strokeWidth={1.5} />,
        title: "Ephemeralization",
        subtitle: "Doing More With Less",
        content: [
            "Fuller coined this term for technology's ability to do \"more and more with less and less until eventually you can do everything with nothing.\"",
            "A smartphone today has more computing power than NASA used to reach the moon. This is ephemeralization in action."
        ]
    },
    {
        icon: <Play size={64} className="text-cyan-400" strokeWidth={1.5} />,
        title: "How to Play",
        subtitle: "Your Mission",
        content: [
            "Click 'Run Infrastructure Solver' to build a global energy network connecting generation sites to consumption centers.",
            "Watch your Energy Access rise and keep Ecological Stress below critical levels. Win by serving 90% of humanity sustainably."
        ]
    }
]

export function IntroModal() {
    const { showIntroModal, closeIntroModal } = useEducationStore()
    const [currentSlide, setCurrentSlide] = useState(0)

    if (!showIntroModal) return null

    const slide = SLIDES[currentSlide]
    const isLastSlide = currentSlide === SLIDES.length - 1
    const isFirstSlide = currentSlide === 0

    const handleNext = () => {
        if (isLastSlide) {
            closeIntroModal()
        } else {
            setCurrentSlide(prev => prev + 1)
        }
    }

    const handlePrev = () => {
        if (!isFirstSlide) {
            setCurrentSlide(prev => prev - 1)
        }
    }

    const handleSkip = () => {
        closeIntroModal()
    }

    return (
        <div className="fixed inset-0 z-[70] flex items-center justify-center backdrop-blur-xl bg-black/95 pointer-events-auto">
            <div className="relative bg-gradient-to-br from-slate-900/95 to-slate-800/90 border border-white/20 rounded-2xl p-8 max-w-2xl w-full mx-4 shadow-2xl">

                {/* Skip button */}
                <button
                    onClick={handleSkip}
                    className="absolute top-4 right-4 text-white/50 hover:text-white transition-colors"
                >
                    <X size={20} />
                </button>

                {/* Slide indicator */}
                <div className="flex justify-center gap-2 mb-8">
                    {SLIDES.map((_, index) => (
                        <button
                            key={index}
                            onClick={() => setCurrentSlide(index)}
                            className={`w-2 h-2 rounded-full transition-all ${
                                index === currentSlide
                                    ? 'bg-cyan-400 w-6'
                                    : 'bg-white/30 hover:bg-white/50'
                            }`}
                        />
                    ))}
                </div>

                {/* Slide content */}
                <AnimatePresence mode="wait">
                    <motion.div
                        key={currentSlide}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        transition={{ duration: 0.2 }}
                        className="text-center"
                    >
                        {/* Icon */}
                        <div className="flex justify-center mb-6">
                            {slide.icon}
                        </div>

                        {/* Title */}
                        <h2 className="text-3xl font-bold text-white mb-2 font-mono uppercase tracking-wider">
                            {slide.title}
                        </h2>

                        {/* Subtitle */}
                        <div className="text-cyan-400/80 text-sm uppercase tracking-widest mb-6 font-mono">
                            {slide.subtitle}
                        </div>

                        {/* Content */}
                        <div className="space-y-4 text-white/80 text-sm leading-relaxed max-w-lg mx-auto">
                            {slide.content.map((paragraph, index) => (
                                <p key={index}>{paragraph}</p>
                            ))}
                        </div>
                    </motion.div>
                </AnimatePresence>

                {/* Navigation */}
                <div className="flex justify-between items-center mt-10">
                    <button
                        onClick={handlePrev}
                        disabled={isFirstSlide}
                        className={`flex items-center gap-2 px-4 py-2 rounded-lg font-mono text-sm uppercase tracking-wider transition-all ${
                            isFirstSlide
                                ? 'text-white/20 cursor-not-allowed'
                                : 'text-white/70 hover:text-white hover:bg-white/10'
                        }`}
                    >
                        <ChevronLeft size={16} />
                        Back
                    </button>

                    <button
                        onClick={handleNext}
                        className="flex items-center gap-2 bg-cyan-500 hover:bg-cyan-400 text-black px-6 py-3 rounded-lg font-bold font-mono uppercase tracking-wider transition-all active:scale-95 shadow-lg shadow-cyan-500/20 border-b-4 border-cyan-700 active:border-b-0 active:translate-y-1"
                    >
                        {isLastSlide ? (
                            <>
                                <Play size={16} />
                                Start Playing
                            </>
                        ) : (
                            <>
                                Next
                                <ChevronRight size={16} />
                            </>
                        )}
                    </button>
                </div>

                {/* Fuller attribution */}
                <div className="text-center mt-8 text-white/30 text-xs font-mono">
                    Inspired by R. Buckminster Fuller (1895-1983)
                </div>
            </div>
        </div>
    )
}
