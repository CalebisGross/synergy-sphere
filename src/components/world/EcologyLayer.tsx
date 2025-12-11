import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { Line } from '@react-three/drei'
import { useSimulatorStore } from '../../store/simulatorStore'
import type { Node, Link } from '../../store/simulatorStore'
import * as THREE from 'three'
import { Vector3, Color, DoubleSide } from 'three'

// Max output for normalization (Three Gorges Dam ~270,000 TJ equivalent)
const MAX_GENERATION_OUTPUT = 270000

/**
 * Calculate extraction intensity (0-1 scale) based on energy output
 */
function calculateExtractionIntensity(node: Node): number {
    const energyOutput = node.resources.find(r => r.type === 'energy')?.output || 0
    return Math.min(1, energyOutput / MAX_GENERATION_OUTPUT)
}

/**
 * Get color for extraction intensity
 * Green (low impact) -> Orange -> Red (high impact)
 */
function getIntensityColor(intensity: number): Color {
    // HSL interpolation: Green (0.33) -> Red (0)
    const hue = (1 - intensity) * 0.33
    return new Color().setHSL(hue, 0.8, 0.5)
}

interface ExtractionIndicatorProps {
    position: Vector3
    color: Color
    intensity: number
}

function ExtractionIndicator({ position, color, intensity }: ExtractionIndicatorProps) {
    const ref = useRef<THREE.Mesh>(null)

    // Ripple/pulse animation
    useFrame((state) => {
        if (ref.current) {
            const t = state.clock.getElapsedTime()
            // Higher intensity = faster ripple
            const pulseSpeed = 1.5 + intensity * 2
            ref.current.material.opacity = 0.3 + Math.sin(t * pulseSpeed) * 0.15
        }
    })

    // Size scaled by intensity (min 0.015, max 0.06)
    const size = 0.015 + intensity * 0.045

    return (
        <mesh ref={ref} position={position}>
            <circleGeometry args={[size, 32]} />
            <meshBasicMaterial
                color={color}
                transparent
                opacity={0.45}
                side={DoubleSide}
                depthWrite={false}
            />
        </mesh>
    )
}

interface FootprintLineProps {
    start: Vector3
    end: Vector3
    efficiency: number
    distanceKm: number
}

function FootprintLine({ start, end, efficiency, distanceKm }: FootprintLineProps) {
    // Color based on efficiency: Orange (inefficient) -> Green (efficient)
    const color = useMemo(() => {
        return new Color('#f97316').lerp(new Color('#86efac'), efficiency)
    }, [efficiency])

    // Width proportional to distance (longer = higher footprint)
    const width = 1 + (distanceKm / 5000) * 2

    return (
        <Line
            points={[
                [start.x, start.y, start.z],
                [end.x, end.y, end.z]
            ]}
            color={color}
            lineWidth={width}
            transparent
            opacity={0.35}
        />
    )
}

interface TransmissionFootprintProps {
    links: Link[]
    nodes: Node[]
    getVector3: (lat: number, lng: number, radius?: number) => { x: number, y: number, z: number }
}

function TransmissionFootprint({ links, nodes, getVector3 }: TransmissionFootprintProps) {
    const lines = useMemo(() => {
        return links.map(link => {
            const source = nodes.find(n => n.id === link.sourceId)
            const target = nodes.find(n => n.id === link.targetId)

            if (!source || !target) return null

            const startPos = getVector3(source.lat, source.lng, 1.008)
            const endPos = getVector3(target.lat, target.lng, 1.008)

            return {
                id: link.id,
                start: new Vector3(startPos.x, startPos.y, startPos.z),
                end: new Vector3(endPos.x, endPos.y, endPos.z),
                efficiency: link.efficiency,
                distanceKm: link.distanceKm
            }
        }).filter(Boolean)
    }, [links, nodes, getVector3])

    return (
        <group>
            {lines.map(line => line && (
                <FootprintLine
                    key={line.id}
                    start={line.start}
                    end={line.end}
                    efficiency={line.efficiency}
                    distanceKm={line.distanceKm}
                />
            ))}
        </group>
    )
}

export function EcologyLayer() {
    const nodes = useSimulatorStore(state => state.nodes)
    const links = useSimulatorStore(state => state.links)
    const getVector3 = useSimulatorStore(state => state.getVector3)

    // Calculate extraction data for generation nodes
    const generationData = useMemo(() => {
        const generationNodes = nodes.filter(n => n.type === 'generation')

        return generationNodes.map(node => {
            const intensity = calculateExtractionIntensity(node)
            const color = getIntensityColor(intensity)
            // Position slightly above globe surface
            const pos = getVector3(node.lat, node.lng, 1.005)

            return {
                id: node.id,
                intensity,
                color,
                position: new Vector3(pos.x, pos.y, pos.z)
            }
        })
    }, [nodes, getVector3])

    return (
        <group>
            {/* Extraction Intensity at generation nodes */}
            {generationData.map(({ id, color, position, intensity }) => (
                <ExtractionIndicator
                    key={id}
                    position={position}
                    color={color}
                    intensity={intensity}
                />
            ))}

            {/* Transmission Line Footprint */}
            <TransmissionFootprint
                links={links}
                nodes={nodes}
                getVector3={getVector3}
            />
        </group>
    )
}
