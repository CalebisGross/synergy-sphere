import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { getRandomQuote, type FullerQuote, type QuoteContext } from '../data/fullerQuotes'

interface EducationState {
    // First-time experience
    hasSeenIntro: boolean
    showIntroModal: boolean

    // About panel
    showAboutPanel: boolean

    // Dymaxion explanation
    showDymaxionExplanation: boolean
    hasDismissedDymaxionExplanation: boolean

    // Contextual quotes
    currentQuote: FullerQuote | null
    quoteHistory: string[]

    // Actions
    markIntroSeen: () => void
    openIntroModal: () => void
    closeIntroModal: () => void
    openAboutPanel: () => void
    closeAboutPanel: () => void
    showDymaxionInfo: () => void
    dismissDymaxionInfo: () => void
    triggerContextualQuote: (context: QuoteContext) => void
    dismissQuote: () => void
}

export const useEducationStore = create<EducationState>()(
    persist(
        (set, get) => ({
            // Initial state
            hasSeenIntro: false,
            showIntroModal: false,
            showAboutPanel: false,
            showDymaxionExplanation: false,
            hasDismissedDymaxionExplanation: false,
            currentQuote: null,
            quoteHistory: [],

            // Actions
            markIntroSeen: () => set({ hasSeenIntro: true }),

            openIntroModal: () => set({ showIntroModal: true }),

            closeIntroModal: () => set({ showIntroModal: false, hasSeenIntro: true }),

            openAboutPanel: () => set({ showAboutPanel: true }),

            closeAboutPanel: () => set({ showAboutPanel: false }),

            showDymaxionInfo: () => {
                const { hasDismissedDymaxionExplanation } = get()
                if (!hasDismissedDymaxionExplanation) {
                    set({ showDymaxionExplanation: true })
                }
            },

            dismissDymaxionInfo: () => set({
                showDymaxionExplanation: false,
                hasDismissedDymaxionExplanation: true
            }),

            triggerContextualQuote: (context: QuoteContext) => {
                const { quoteHistory, currentQuote } = get()

                // Don't show a new quote if one is already showing
                if (currentQuote) return

                // Get a random quote for this context, excluding recently shown ones
                const recentQuotes = quoteHistory.slice(-5)
                const quote = getRandomQuote(context, recentQuotes)

                if (quote) {
                    set({
                        currentQuote: quote,
                        quoteHistory: [...quoteHistory, quote.id]
                    })
                }
            },

            dismissQuote: () => set({ currentQuote: null })
        }),
        {
            name: 'synergy-sphere-education',
            partialize: (state) => ({
                hasSeenIntro: state.hasSeenIntro,
                hasDismissedDymaxionExplanation: state.hasDismissedDymaxionExplanation,
                quoteHistory: state.quoteHistory
            })
        }
    )
)
