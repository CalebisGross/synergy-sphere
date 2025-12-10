import { useRef, useMemo, useEffect, useState } from 'react'
import { useSimulatorStore } from '../../store/simulatorStore'
import { useLoader, useThree } from '@react-three/fiber'
import { TextureLoader, Mesh, CanvasTexture, DoubleSide, NearestFilter, BufferGeometry, Float32BufferAttribute } from 'three'
import { Sphere } from '@react-three/drei'
import { geoIcosahedral } from 'd3-geo-polygon'
import { geoGraticule, geoPath } from 'd3-geo'
import * as topojson from 'topojson-client'
// We will fetch the atlas data dynamically or bundle a small version
// For now, let's try fetching standard 110m atlas

function DymaxionPlane() {
    const canvasRef = useRef<HTMLCanvasElement>(document.createElement('canvas'))
    const [texture, setTexture] = useState<CanvasTexture | null>(null)
    const [geometry, setGeometry] = useState<BufferGeometry | null>(null)

    // 1. Fetch Data & Generate Texture
    useEffect(() => {
        fetch('https://unpkg.com/world-atlas@2/land-50m.json')
            .then(response => response.json())
            .then(world => {
                const canvas = canvasRef.current
                canvas.width = 2048
                canvas.height = 1024
                const context = canvas.getContext('2d')
                if (!context) return

                // Style: Cyber-blueprint
                const oceanColor = 'rgba(0,0,0,0)' // Transparent background for cutout effect? Or Dark Blue?
                // Actually, let's do Dark Blue for Ocean, Cyan for Land
                context.clearRect(0, 0, canvas.width, canvas.height)

                // Projection
                // Fit to canvas with some padding
                const projection = geoIcosahedral()
                    .fitExtent([[50, 50], [canvas.width - 50, canvas.height - 50]], { type: 'Sphere' })

                const pathGenerator = geoPath().projection(projection).context(context)

                // 1. Draw "Oceans" (The layout of the Dymaxion net)
                // The logical sphere outline in Dymaxion is the "ocean" surface 
                context.beginPath()
                pathGenerator({ type: 'Sphere' })
                context.fillStyle = '#0f172a' // Slate-900 (Deep Ocean)
                context.fill()
                context.lineWidth = 2
                context.strokeStyle = '#334155' // Slate-700
                context.stroke()

                // 2. Graticule
                const graticule = geoGraticule()
                context.beginPath()
                pathGenerator(graticule())
                context.lineWidth = 0.5
                context.strokeStyle = '#1e293b' // Slate-800
                context.stroke()

                // 3. Landmasses
                const land = topojson.feature(world, world.objects.land)
                context.beginPath()
                pathGenerator(land)
                context.fillStyle = '#164e63' // Cyan-900 (Dark Land)
                context.fill()
                context.lineWidth = 1
                context.strokeStyle = '#22d3ee' // Cyan-400 (Neon Edge)
                context.stroke()

                const tex = new CanvasTexture(canvas)
                tex.minFilter = NearestFilter
                tex.magFilter = NearestFilter
                tex.needsUpdate = true
                setTexture(tex)

                // Helper to construct geometry that matches the aspect ratio of the bounding box
                // The dymaxion projection is roughly 2.5 : 1 ?? No, d3-geo-polygon fits it.
                // We fit it to 2048x1024 (2:1). So a Plane of [5, 2.5] is correct.
            })
    }, [])

    if (!texture) return null

    return (
        <mesh renderOrder={0}>
            {/* 2:1 Aspect Ratio matches our canvas */}
            <planeGeometry args={[5, 2.5]} />
            <meshBasicMaterial
                map={texture}
                side={DoubleSide}
                transparent={true}
                alphaTest={0.1} // Cut out the empty canvas space if any
            />
        </mesh>
    )
}

export function Earth() {
    const earthRef = useRef<Mesh>(null)
    const viewMode = useSimulatorStore(state => state.viewMode)

    const [colorMap] = useLoader(TextureLoader, [
        'https://raw.githubusercontent.com/mrdoob/three.js/master/examples/textures/planets/earth_atmos_2048.jpg',
    ])

    return (
        <group>
            {viewMode === 'globe' ? (
                <>
                    {/* Spherical Earth */}
                    <mesh ref={earthRef} renderOrder={0}>
                        <sphereGeometry args={[1, 64, 64]} />
                        <meshStandardMaterial
                            map={colorMap}
                            roughness={0.6}
                            metalness={0.2}
                        />
                    </mesh>
                    <Sphere args={[1.025, 64, 64]} renderOrder={2}>
                        <meshBasicMaterial color="#4488ff" transparent opacity={0.15} blending={2} side={1} depthWrite={false} />
                    </Sphere>
                </>
            ) : (
                <DymaxionPlane />
            )}
        </group>
    )
}
