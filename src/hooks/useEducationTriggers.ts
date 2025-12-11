import { useEffect, useRef } from 'react'
import { useGameStore } from '../store/gameStore'
import { useSimulatorStore } from '../store/simulatorStore'
import { useEducationStore } from '../store/educationStore'

export function useEducationTriggers() {
    const globalStats = useGameStore(state => state.globalStats)
    const links = useSimulatorStore(state => state.links)
    const triggerContextualQuote = useEducationStore(state => state.triggerContextualQuote)

    const prevLinksCount = useRef(0)
    const triggeredMilestones = useRef(new Set<string>())

    // First link created
    useEffect(() => {
        if (links.length > 0 && prevLinksCount.current === 0) {
            triggerContextualQuote('first_link')
        }
        prevLinksCount.current = links.length
    }, [links.length, triggerContextualQuote])

    // Milestone-based triggers
    useEffect(() => {
        // High efficiency milestone (> 80%)
        if (
            globalStats.ephemeralizationIndex > 0.8 &&
            !triggeredMilestones.current.has('high_eff')
        ) {
            triggeredMilestones.current.add('high_eff')
            triggerContextualQuote('high_efficiency')
        }

        // Low stress milestone (< 30% stress with > 50% humanity served)
        if (
            globalStats.ecologicalStress < 30 &&
            globalStats.humanityServed > 50 &&
            !triggeredMilestones.current.has('low_stress')
        ) {
            triggeredMilestones.current.add('low_stress')
            triggerContextualQuote('low_stress')
        }

        // Humanity milestones (50%, 75%, 90%)
        const humanityMilestones = [50, 75, 90]
        humanityMilestones.forEach(milestone => {
            const milestoneKey = `humanity_${milestone}`
            if (
                globalStats.humanityServed >= milestone &&
                !triggeredMilestones.current.has(milestoneKey)
            ) {
                triggeredMilestones.current.add(milestoneKey)
                triggerContextualQuote('humanity_milestone')
            }
        })
    }, [globalStats, triggerContextualQuote])
}
