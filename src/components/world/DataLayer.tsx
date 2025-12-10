import { useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { useSimulatorStore } from '../../store/simulatorStore'
import { Vector3, Color } from 'three'

function latLngToVector3(lat: number, lng: number, radius: number): Vector3 {
    const phi = (90 - lat) * (Math.PI / 180)
    const theta = (lng + 180) * (Math.PI / 180)

    const x = -(radius * Math.sin(phi) * Math.cos(theta))
    const z = (radius * Math.sin(phi) * Math.sin(theta))
    const y = (radius * Math.cos(phi))

    return new Vector3(x, y, z)
}

function Node({ position, color, value, onClick }: { position: Vector3, color: Color, value: number, onClick: () => void }) {
    const ref = useRef<any>()
    const [hovered, setHovered] = useState(false)

    // Pulse animation based on utilization
    useFrame((state) => {
        if (ref.current) {
            const t = state.clock.getElapsedTime()
            const scale = 1 + Math.sin(t * 3) * 0.2
            ref.current.scale.setScalar(0.02 * scale * (hovered ? 1.5 : 1))
            ref.current.material.emissiveIntensity = 0.5 + Math.sin(t * 2) * 0.5
        }
    })

    return (
        <mesh
            ref={ref}
            position={position}
            onClick={(e) => { e.stopPropagation(); onClick() }}
            onPointerOver={() => { setHovered(true); document.body.style.cursor = 'pointer' }}
            onPointerOut={() => { setHovered(false); document.body.style.cursor = 'auto' }}
        >
            <sphereGeometry args={[1, 16, 16]} />
            <meshStandardMaterial color={color} emissive={color} emissiveIntensity={1} toneMapped={false} />
        </mesh>
    )
}

export function DataLayer() {
    const nodes = useSimulatorStore(state => state.nodes)
    const selectNode = useSimulatorStore(state => state.selectNode)
    const getVector3 = useSimulatorStore(state => state.getVector3)

    return (
        <group>
            {nodes.map((node) => {
                const posData = getVector3(node.lat, node.lng, 1.01)
                const pos = new Vector3(posData.x, posData.y, posData.z)
                const color = node.type === 'generation' ? new Color('#fbbf24') : new Color('#4ade80')

                // Visual Metric: Ratio of Total Load to Total Capacity (Energy)
                const energyProfile = node.resources.find(r => r.type === 'energy')
                const value = energyProfile && energyProfile.output > 0
                    ? energyProfile.currentLoad / energyProfile.output
                    : 0.1

                return (
                    <Node
                        key={node.id}
                        position={pos}
                        color={color}
                        value={value}
                        onClick={() => selectNode(node.id)}
                    />
                )
            })}
        </group>
    )
}
