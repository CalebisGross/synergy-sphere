export type QuoteContext =
    | 'first_link'
    | 'optimization_run'
    | 'high_efficiency'
    | 'low_stress'
    | 'humanity_milestone'
    | 'view_switch'

export interface FullerQuote {
    id: string
    text: string
    source: string
    contexts: QuoteContext[]
}

export const FULLER_QUOTES: FullerQuote[] = [
    {
        id: 'energy-crisis',
        text: "There is no energy crisis, only a crisis of ignorance.",
        source: "Critical Path, 1981",
        contexts: ['optimization_run', 'first_link']
    },
    {
        id: 'architects-future',
        text: "We are called to be architects of the future, not its victims.",
        source: "Keynote Address, 1967",
        contexts: ['first_link', 'humanity_milestone']
    },
    {
        id: 'change-reality',
        text: "You never change things by fighting the existing reality. To change something, build a new model that makes the existing model obsolete.",
        source: "Critical Path, 1981",
        contexts: ['optimization_run', 'high_efficiency']
    },
    {
        id: 'doing-more-less',
        text: "Ephemeralization is doing more with less, and technology is the means by which we achieve it.",
        source: "Operating Manual for Spaceship Earth, 1969",
        contexts: ['high_efficiency', 'low_stress']
    },
    {
        id: 'world-game',
        text: "Make the world work, for 100% of humanity, in the shortest possible time, through spontaneous cooperation, without ecological offense or the disadvantage of anyone.",
        source: "World Game Introduction, 1969",
        contexts: ['humanity_milestone', 'first_link']
    },
    {
        id: 'livingry',
        text: "Either war is obsolete or men are. We must shift from weaponry to livingry.",
        source: "Utopia or Oblivion, 1969",
        contexts: ['low_stress', 'humanity_milestone']
    },
    {
        id: 'integrity',
        text: "Integrity is the essence of everything successful.",
        source: "Critical Path, 1981",
        contexts: ['high_efficiency']
    },
    {
        id: 'dare-naive',
        text: "Dare to be naive.",
        source: "Synergetics, 1975",
        contexts: ['first_link', 'view_switch']
    },
    {
        id: 'dymaxion-map',
        text: "The Dymaxion Map shows our planet as one island in one ocean, without any visible distortion of the relative shapes and sizes of the land areas.",
        source: "R. Buckminster Fuller, 1954",
        contexts: ['view_switch']
    },
    {
        id: 'spaceship-earth',
        text: "We are all astronauts on a little spaceship called Earth.",
        source: "Operating Manual for Spaceship Earth, 1969",
        contexts: ['view_switch', 'humanity_milestone']
    },
    {
        id: 'wealth',
        text: "Wealth is our organized capability to cope effectively with the environment in sustaining our healthy regeneration and decreasing both the physical and metaphysical restrictions of the forward days of our lives.",
        source: "Operating Manual for Spaceship Earth, 1969",
        contexts: ['high_efficiency', 'humanity_milestone']
    },
    {
        id: 'synergy',
        text: "Synergy means behavior of whole systems unpredicted by the behavior of their parts taken separately.",
        source: "Synergetics, 1975",
        contexts: ['optimization_run', 'high_efficiency']
    }
]

export function getQuotesByContext(context: QuoteContext): FullerQuote[] {
    return FULLER_QUOTES.filter(q => q.contexts.includes(context))
}

export function getRandomQuote(
    context: QuoteContext,
    excludeIds: string[] = []
): FullerQuote | null {
    const available = getQuotesByContext(context)
        .filter(q => !excludeIds.includes(q.id))

    if (available.length === 0) return null
    return available[Math.floor(Math.random() * available.length)]
}
