import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { useSimulatorStore } from '../../store/simulatorStore'
import type { Node } from '../../store/simulatorStore'
import * as THREE from 'three'
import { Vector3, Color, DoubleSide } from 'three'

// Population-to-demand conversion factor (from dataLoader.ts)
const POPULATION_TO_TJ_DEMAND = 0.000009

/**
 * Calculate needs satisfaction for a node (0-1 scale)
 * 0 = no needs met, 1 = all needs fully met
 */
function calculateNeedsSatisfaction(node: Node): number {
    const satisfactions = node.resources
        .filter(r => r.demand > 0)
        .map(r => Math.min(1, r.currentLoad / r.demand))

    return satisfactions.length > 0
        ? satisfactions.reduce((a, b) => a + b, 0) / satisfactions.length
        : 0
}

/**
 * Extract population from node's energy demand
 */
function extractPopulation(node: Node): number {
    const energyResource = node.resources.find(r => r.type === 'energy')
    if (energyResource && energyResource.demand > 0) {
        return Math.round(energyResource.demand / POPULATION_TO_TJ_DEMAND)
    }
    return 0
}

/**
 * Interpolate between red, yellow, and green based on satisfaction
 */
function getSatisfactionColor(satisfaction: number): Color {
    if (satisfaction < 0.5) {
        // Red to Yellow (0 -> 0.5)
        return new Color('#ef4444').lerp(new Color('#eab308'), satisfaction * 2)
    } else {
        // Yellow to Green (0.5 -> 1)
        return new Color('#eab308').lerp(new Color('#22c55e'), (satisfaction - 0.5) * 2)
    }
}

interface NeedsIndicatorProps {
    position: Vector3
    color: Color
    satisfaction: number
    population: number
}

function NeedsIndicator({ position, color, satisfaction, population }: NeedsIndicatorProps) {
    const ref = useRef<THREE.Mesh>(null)

    // Pulse animation - faster pulse for lower satisfaction (visual urgency)
    useFrame((state) => {
        if (ref.current) {
            const t = state.clock.getElapsedTime()
            // Low satisfaction = faster pulse (2-6 Hz range)
            const pulseSpeed = 2 + (1 - satisfaction) * 4
            const scale = 1 + Math.sin(t * pulseSpeed) * 0.15
            ref.current.scale.setScalar(scale)
            ref.current.material.opacity = 0.4 + Math.sin(t * pulseSpeed) * 0.2
        }
    })

    // Ring size scaled by population (normalized to max ~40M like Tokyo)
    // Base size 0.03, max additional 0.05
    const ringScale = 0.03 + Math.min(population / 40000000, 1) * 0.05
    const innerRadius = ringScale * 0.6
    const outerRadius = ringScale

    return (
        <mesh ref={ref} position={position}>
            <ringGeometry args={[innerRadius, outerRadius, 32]} />
            <meshBasicMaterial
                color={color}
                transparent
                opacity={0.6}
                side={DoubleSide}
                depthWrite={false}
            />
        </mesh>
    )
}

export function HumanNeedsLayer() {
    const nodes = useSimulatorStore(state => state.nodes)
    const getVector3 = useSimulatorStore(state => state.getVector3)

    // Calculate all node data with memoization for performance
    const nodeData = useMemo(() => {
        // Filter to only consumption nodes (cities with populations)
        const consumptionNodes = nodes.filter(n => n.type === 'consumption')

        return consumptionNodes.map(node => {
            const satisfaction = calculateNeedsSatisfaction(node)
            const color = getSatisfactionColor(satisfaction)
            const population = extractPopulation(node)
            // Position slightly above DataLayer's 1.01 radius
            const pos = getVector3(node.lat, node.lng, 1.02)

            return {
                id: node.id,
                satisfaction,
                color,
                population,
                position: new Vector3(pos.x, pos.y, pos.z)
            }
        })
    }, [nodes, getVector3])

    return (
        <group>
            {nodeData.map(({ id, color, position, satisfaction, population }) => (
                <NeedsIndicator
                    key={id}
                    position={position}
                    color={color}
                    satisfaction={satisfaction}
                    population={population}
                />
            ))}
        </group>
    )
}
