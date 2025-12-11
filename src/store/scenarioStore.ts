import { create } from 'zustand'
import { useGameStore } from './gameStore'

interface GameStats {
    energyAccess: number
    ecologicalStress: number
}

export interface Scenario {
    id: string
    title: string
    description: string
    objective: string // Text description
    checkWinCondition: (stats: GameStats) => boolean
    checkLossCondition: (stats: GameStats) => boolean
}

interface ScenarioState {
    activeScenario: Scenario | null
    gameStatus: 'playing' | 'won' | 'lost'
    startScenario: (scenarioId: string) => void
    checkStatus: () => void
}

const SCENARIOS: Record<string, Scenario> = {
    'energy-abundance': {
        id: 'energy-abundance',
        title: 'Operation: Sun King',
        description: 'The world is energy starved. Establish a global grid to bring cheap, clean power to 90% of the population.',
        objective: 'Reach 90% Energy Access before Stress exceeds 95%',
        checkWinCondition: (stats) => stats.energyAccess >= 90,
        checkLossCondition: (stats) => stats.ecologicalStress >= 95
    }
}

export const useScenarioStore = create<ScenarioState>((set, get) => ({
    activeScenario: SCENARIOS['energy-abundance'], // Default playing this
    gameStatus: 'playing',

    startScenario: (id) => set({ activeScenario: SCENARIOS[id], gameStatus: 'playing' }),

    checkStatus: () => {
        const { activeScenario, gameStatus } = get()
        if (!activeScenario || gameStatus !== 'playing') return

        const stats = useGameStore.getState().globalStats

        if (activeScenario.checkWinCondition(stats)) {
            set({ gameStatus: 'won' })
        } else if (activeScenario.checkLossCondition(stats)) {
            set({ gameStatus: 'lost' })
        }
    }
}))
