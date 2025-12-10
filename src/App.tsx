import { Scene } from './components/world/Scene'
import { GlobalDashboard } from './components/ui/GlobalDashboard'
import { OptimizationControls } from './components/ui/OptimizationControls'
import { InfoPanel } from './components/ui/InfoPanel'
import { GameStatusOverlay } from './components/ui/GameStatusOverlay'
import { Attribution } from './components/ui/Attribution'

function App() {
  return (
    <div className="w-full h-[100vh] relative bg-black overflow-hidden flex flex-col">
      <Scene />
      <GlobalDashboard />
      <OptimizationControls />
      <InfoPanel />
      <GameStatusOverlay />
      <Attribution />
    </div>
  )
}

export default App
