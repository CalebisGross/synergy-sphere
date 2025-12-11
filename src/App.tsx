import { useEffect } from 'react'
import { Scene } from './components/world/Scene'
import { GlobalDashboard } from './components/ui/GlobalDashboard'
import { OptimizationControls } from './components/ui/OptimizationControls'
import { InfoPanel } from './components/ui/InfoPanel'
import { GameStatusOverlay } from './components/ui/GameStatusOverlay'
import { Attribution } from './components/ui/Attribution'
import { IntroModal } from './components/ui/IntroModal'
import { AboutPanel } from './components/ui/AboutPanel'
import { DymaxionExplanation } from './components/ui/DymaxionExplanation'
import { ContextualQuote } from './components/ui/ContextualQuote'
import { useEducationStore } from './store/educationStore'
import { useEducationTriggers } from './hooks/useEducationTriggers'

function App() {
  const { hasSeenIntro, openIntroModal } = useEducationStore()

  // Show intro modal on first visit
  useEffect(() => {
    if (!hasSeenIntro) {
      openIntroModal()
    }
  }, [hasSeenIntro, openIntroModal])

  // Monitor game state for contextual quote triggers
  useEducationTriggers()

  return (
    <div className="w-full h-[100vh] relative bg-black overflow-hidden flex flex-col">
      <Scene />
      <GlobalDashboard />
      <OptimizationControls />
      <InfoPanel />
      <GameStatusOverlay />
      <Attribution />
      {/* Educational content components */}
      <IntroModal />
      <AboutPanel />
      <DymaxionExplanation />
      <ContextualQuote />
    </div>
  )
}

export default App
