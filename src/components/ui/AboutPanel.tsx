import { useState } from 'react'
import { useEducationStore } from '../../store/educationStore'
import { X, ExternalLink, User, History, Heart } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

type Tab = 'biography' | 'history' | 'credits'

export function AboutPanel() {
    const { showAboutPanel, closeAboutPanel } = useEducationStore()
    const [activeTab, setActiveTab] = useState<Tab>('biography')

    if (!showAboutPanel) return null

    return (
        <AnimatePresence>
            <motion.div
                initial={{ x: -100, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: -100, opacity: 0 }}
                className="absolute left-6 top-24 w-96 max-h-[80vh] overflow-hidden pointer-events-auto z-50 font-mono"
            >
                <div className="bg-black/90 backdrop-blur-md border border-white/20 rounded-lg shadow-2xl flex flex-col max-h-[80vh]">

                    {/* Header */}
                    <div className="flex items-center justify-between p-4 border-b border-white/10">
                        <h2 className="text-lg font-bold text-white uppercase tracking-wider">
                            About Fuller
                        </h2>
                        <button
                            onClick={closeAboutPanel}
                            className="text-white/50 hover:text-white transition-colors"
                        >
                            <X size={18} />
                        </button>
                    </div>

                    {/* Tabs */}
                    <div className="flex border-b border-white/10">
                        <TabButton
                            active={activeTab === 'biography'}
                            onClick={() => setActiveTab('biography')}
                            icon={<User size={14} />}
                            label="Biography"
                        />
                        <TabButton
                            active={activeTab === 'history'}
                            onClick={() => setActiveTab('history')}
                            icon={<History size={14} />}
                            label="World Game"
                        />
                        <TabButton
                            active={activeTab === 'credits'}
                            onClick={() => setActiveTab('credits')}
                            icon={<Heart size={14} />}
                            label="Credits"
                        />
                    </div>

                    {/* Content */}
                    <div className="p-4 overflow-y-auto flex-1">
                        {activeTab === 'biography' && <BiographyContent />}
                        {activeTab === 'history' && <HistoryContent />}
                        {activeTab === 'credits' && <CreditsContent />}
                    </div>
                </div>
            </motion.div>
        </AnimatePresence>
    )
}

function TabButton({
    active,
    onClick,
    icon,
    label
}: {
    active: boolean
    onClick: () => void
    icon: React.ReactNode
    label: string
}) {
    return (
        <button
            onClick={onClick}
            className={`flex-1 flex items-center justify-center gap-2 px-3 py-3 text-xs uppercase tracking-wider transition-all ${
                active
                    ? 'text-cyan-400 bg-cyan-400/10 border-b-2 border-cyan-400'
                    : 'text-white/50 hover:text-white/80 hover:bg-white/5'
            }`}
        >
            {icon}
            {label}
        </button>
    )
}

function BiographyContent() {
    return (
        <div className="space-y-4 text-sm text-white/80">
            <div className="text-center mb-6">
                <div className="text-2xl font-bold text-white mb-1">
                    R. Buckminster Fuller
                </div>
                <div className="text-white/50 text-xs">
                    1895 - 1983
                </div>
            </div>

            <p>
                Richard Buckminster Fuller was an American architect, systems theorist,
                author, designer, inventor, and futurist. He was one of the most
                influential thinkers of the 20th century.
            </p>

            <p>
                Fuller is best known for popularizing the geodesic dome, the strongest
                structure known relative to its weight. The geodesic dome at EPCOT
                Center is perhaps the most famous example.
            </p>

            <div className="bg-white/5 rounded-lg p-3 border border-white/10">
                <div className="text-xs text-white/50 uppercase tracking-wider mb-2">
                    Key Works
                </div>
                <ul className="space-y-1 text-xs">
                    <li>Operating Manual for Spaceship Earth (1969)</li>
                    <li>Critical Path (1981)</li>
                    <li>Synergetics (1975)</li>
                    <li>Utopia or Oblivion (1969)</li>
                </ul>
            </div>

            <div className="bg-white/5 rounded-lg p-3 border border-white/10">
                <div className="text-xs text-white/50 uppercase tracking-wider mb-2">
                    Inventions & Concepts
                </div>
                <ul className="space-y-1 text-xs">
                    <li>Geodesic Dome (1954)</li>
                    <li>Dymaxion Map (1943)</li>
                    <li>Dymaxion House & Car</li>
                    <li>Tensegrity Structures</li>
                    <li>Ephemeralization</li>
                </ul>
            </div>
        </div>
    )
}

function HistoryContent() {
    return (
        <div className="space-y-4 text-sm text-white/80">
            <div className="text-center mb-6">
                <div className="text-xl font-bold text-white mb-1">
                    The World Game
                </div>
                <div className="text-white/50 text-xs">
                    Founded 1969
                </div>
            </div>

            <p>
                Fuller conceived the World Game in 1961 as an alternative to war
                games. Instead of simulating military conflict, participants
                would work together to solve global problems.
            </p>

            <p>
                The core question: "How do we make the world work for 100% of
                humanity in the shortest possible time through spontaneous
                cooperation without ecological damage or disadvantage to anyone?"
            </p>

            <div className="bg-cyan-950/50 rounded-lg p-3 border border-cyan-500/30">
                <div className="text-xs text-cyan-400 uppercase tracking-wider mb-2">
                    The Challenge
                </div>
                <p className="text-xs text-white/70">
                    Fuller believed that with comprehensive data about global
                    resources and advanced computing, we could optimize resource
                    distribution to benefit everyone—if only we had the will.
                </p>
            </div>

            <p>
                The World Game has been played at universities and conferences
                worldwide. It influenced sustainability thinking, systems theory,
                and the modern environmental movement.
            </p>

            <div className="bg-white/5 rounded-lg p-3 border border-white/10">
                <div className="text-xs text-white/50 uppercase tracking-wider mb-2">
                    Legacy
                </div>
                <p className="text-xs">
                    Today, the Buckminster Fuller Institute continues his work,
                    awarding the annual Fuller Challenge prize to projects that
                    solve humanity's most pressing problems.
                </p>
            </div>
        </div>
    )
}

function CreditsContent() {
    return (
        <div className="space-y-4 text-sm text-white/80">
            <div className="text-center mb-6">
                <div className="text-xl font-bold text-white mb-1">
                    Standing on Shoulders
                </div>
                <div className="text-white/50 text-xs italic">
                    "If I have seen further, it is by standing on the shoulders of giants."
                </div>
            </div>

            <p>
                Synergy Sphere is inspired by Buckminster Fuller's vision for
                global cooperation and sustainable resource management.
            </p>

            <div className="bg-white/5 rounded-lg p-3 border border-white/10">
                <div className="text-xs text-white/50 uppercase tracking-wider mb-2">
                    Learn More
                </div>
                <div className="space-y-2">
                    <ExternalLinkItem
                        href="https://www.bfi.org/"
                        label="Buckminster Fuller Institute"
                    />
                    <ExternalLinkItem
                        href="https://en.wikipedia.org/wiki/Critical_Path_(book)"
                        label="Critical Path (Book)"
                    />
                    <ExternalLinkItem
                        href="https://en.wikipedia.org/wiki/World_Game"
                        label="World Game (Wikipedia)"
                    />
                    <ExternalLinkItem
                        href="https://en.wikipedia.org/wiki/Dymaxion_map"
                        label="Dymaxion Map (Wikipedia)"
                    />
                </div>
            </div>

            <div className="bg-white/5 rounded-lg p-3 border border-white/10">
                <div className="text-xs text-white/50 uppercase tracking-wider mb-2">
                    Data Sources
                </div>
                <div className="space-y-2">
                    <ExternalLinkItem
                        href="https://ourworldindata.org/"
                        label="Our World in Data"
                    />
                    <ExternalLinkItem
                        href="https://github.com/topojson/world-atlas"
                        label="World Atlas (TopoJSON)"
                    />
                </div>
            </div>

            <div className="text-center text-xs text-white/40 mt-6 pt-4 border-t border-white/10">
                Built with React, Three.js, and Zustand
            </div>
        </div>
    )
}

function ExternalLinkItem({ href, label }: { href: string; label: string }) {
    return (
        <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 text-cyan-400 hover:text-cyan-300 transition-colors text-xs"
        >
            <ExternalLink size={12} />
            {label}
        </a>
    )
}
