import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { useSimulatorStore } from '../../store/simulatorStore'
import { useScenarioStore } from '../../store/scenarioStore'
import { useGameStore } from '../../store/gameStore'

export function SimulationLoop() {
    const tick = useSimulatorStore(state => state.tick)
    const checkStatus = useScenarioStore(state => state.checkStatus)
    const updateStats = useGameStore(state => state.updateStats)
    const timeSinceLastCheck = useRef(0)

    useFrame((state, delta) => {
        // Delta is time in seconds since last frame
        // We cap delta to avoid huge jumps if tab is backgrounded
        const dt = Math.min(delta, 0.1)
        tick(dt)

        // Throttle win/loss checking to ~1 per second for performance
        timeSinceLastCheck.current += dt
        if (timeSinceLastCheck.current >= 1.0) {
            updateStats()
            checkStatus()
            timeSinceLastCheck.current = 0
        }
    })

    return null
}
