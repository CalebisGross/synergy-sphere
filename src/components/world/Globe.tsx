import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Group } from 'three'
import { Earth } from './Earth'
import { LayerManager } from './LayerManager'

export function Globe() {
    const groupRef = useRef<Group>(null)

    useFrame((_, delta) => {
        if (groupRef.current) {
            // Slow, majestic rotation
            groupRef.current.rotation.y += delta * 0.05
        }
    })

    return (
        <group ref={groupRef} rotation={[0, 0, 0.41]}> {/* Axial tilt applied here */}
            <Earth />
            <LayerManager />
        </group>
    )
}
