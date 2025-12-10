import { useSimulatorStore, type Link } from '../../store/simulatorStore'
import { useMemo, useRef } from 'react'
import { QuadraticBezierLine } from '@react-three/drei'
import { Vector3, Color } from 'three'
import { useFrame } from '@react-three/fiber'

// Helper to convert Lat/Lng to 3D position
function latLngToVector3(lat: number, lng: number, radius: number = 1) {
    const phi = (90 - lat) * (Math.PI / 180)
    const theta = (lng + 180) * (Math.PI / 180)

    const x = -(radius * Math.sin(phi) * Math.cos(theta))
    const z = radius * Math.sin(phi) * Math.sin(theta)
    const y = radius * Math.cos(phi)

    return new Vector3(x, y, z)
}

function FlowArc({ link, start, end, mid }: { link: Link, start: Vector3, end: Vector3, mid: Vector3 }) {
    const ref = useRef<any>(null)

    useFrame((state, delta) => {
        if (ref.current && ref.current.material) {
            // Animate dash offset to create flow effect
            // Speed proportional to efficiency or fixed constant
            ref.current.material.dashOffset -= delta * 2 // Flow speed
        }
    })

    return (
        <QuadraticBezierLine
            ref={ref}
            start={start}
            end={end}
            mid={mid}
            color={new Color('#22d3ee')} // Cyan-400
            lineWidth={2}
            dashed={true}
            dashScale={2}
            dashSize={3}
            gapSize={2}
            transparent
            opacity={0.8}
        />
    )
}

export function ConnectivityLayer() {
    const links = useSimulatorStore(state => state.links)
    const nodes = useSimulatorStore(state => state.nodes)
    const getVector3 = useSimulatorStore(state => state.getVector3)
    const viewMode = useSimulatorStore(state => state.viewMode)

    const arcs = useMemo(() => {
        return links.map(link => {
            const source = nodes.find(n => n.id === link.sourceId)
            const target = nodes.find(n => n.id === link.targetId)

            if (!source || !target) return null

            const startPos = getVector3(source.lat, source.lng, 1.01)
            const endPos = getVector3(target.lat, target.lng, 1.01)

            const start = new Vector3(startPos.x, startPos.y, startPos.z)
            const end = new Vector3(endPos.x, endPos.y, endPos.z)

            // Dynamic Arc Height:
            // Globe: Arced (Midpoint elevated by distance)
            // Map: Flat (Linearly interpolated midpoint with Z=0)
            let midPoint: Vector3

            if (viewMode === 'globe') {
                midPoint = new Vector3().addVectors(start, end).multiplyScalar(0.5).normalize().multiplyScalar(1 + (link.distanceKm / 10000))
            } else {
                // Flat arc (or slight curve) for Map
                midPoint = new Vector3().addVectors(start, end).multiplyScalar(0.5)
                midPoint.z += 0.2 // Slight pop
            }

            return (
                <FlowArc
                    key={link.id}
                    link={link}
                    start={start}
                    end={end}
                    mid={midPoint}
                />
            )
        })
    }, [links, nodes, getVector3, viewMode])

    return (
        <group>
            {arcs}
        </group>
    )
}
