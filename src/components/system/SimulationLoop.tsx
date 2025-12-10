import { useFrame } from '@react-three/fiber'
import { useSimulatorStore } from '../../store/simulatorStore'

export function SimulationLoop() {
    const tick = useSimulatorStore(state => state.tick)

    useFrame((state, delta) => {
        // Delta is time in seconds since last frame
        // We cap delta to avoid huge jumps if tab is backgrounded
        const dt = Math.min(delta, 0.1)
        tick(dt)
    })

    return null
}
