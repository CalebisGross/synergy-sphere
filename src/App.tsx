import { Scene } from './components/world/Scene'
import { GlobalDashboard } from './components/ui/GlobalDashboard'
import { OptimizationControls } from './components/ui/OptimizationControls'
import { InfoPanel } from './components/ui/InfoPanel'

function App() {
  return (
    <div className="w-full h-[100vh] relative bg-black overflow-hidden flex flex-col">
      <Scene />
      <GlobalDashboard />
      <OptimizationControls />
      <InfoPanel />
    </div>
  )
}

export default App
