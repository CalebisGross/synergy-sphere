import { Canvas } from '@react-three/fiber'
import { OrbitControls, Stars } from '@react-three/drei'
import { Suspense } from 'react'
// import { EffectComposer, Bloom } from '@react-three/postprocessing'
import { Globe } from './Globe'
import { SimulationLoop } from '../system/SimulationLoop'

export function Scene() {
    return (
        <Canvas
            camera={{ position: [0, 0, 4.5], fov: 45 }}
            gl={{ antialias: false, alpha: false, stencil: false, depth: false }}
            style={{ width: '100%', height: '100%', display: 'block' }}
        >
            <color attach="background" args={['#020205']} />

            {/* Sun Light (simulated from a side) */}
            <directionalLight position={[5, 3, 5]} intensity={2.5} />
            <ambientLight intensity={0.2} />

            <Suspense fallback={null}>
                <Globe />
                <Stars radius={300} depth={50} count={6000} factor={4} saturation={0} fade speed={0.5} />
                <SimulationLoop />
            </Suspense>

            {/* <EffectComposer>
                <Bloom luminanceThreshold={0.5} luminanceSmoothing={0.9} height={300} intensity={1.5} />
            </EffectComposer> */}

            <OrbitControls
                enablePan={false}
                enableZoom={true}
                minDistance={2.5}
                maxDistance={12}
                rotateSpeed={0.5}
            />
        </Canvas>
    )
}
