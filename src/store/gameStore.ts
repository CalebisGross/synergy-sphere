import { create } from 'zustand'
import { useSimulatorStore } from './simulatorStore'

export interface GlobalStats {
  humanityServed: number        // % of world population with needs met (0-100)
  energyAccess: number          // % with energy access (0-100)
  waterAccess: number           // % with clean water (0-100)
  materialsAccess: number       // % with basic materials (0-100)
  ecologicalStress: number      // 0-100 environmental impact
  ephemeralizationIndex: number // output/input efficiency ratio
}

interface GameState {
  globalStats: GlobalStats
  updateStats: () => void
}

export const useGameStore = create<GameState>((set) => ({
  globalStats: {
    humanityServed: 0,
    energyAccess: 0,
    waterAccess: 0,
    materialsAccess: 0,
    ecologicalStress: 0,
    ephemeralizationIndex: 0
  },

  updateStats: () => {
    const simState = useSimulatorStore.getState()

    // Calculate Energy Access: (total energy delivered / total energy demand) * 100
    let totalEnergyOutput = 0
    let totalEnergyDemand = 0
    let totalWaterOutput = 0
    let totalWaterDemand = 0
    let totalMaterialsOutput = 0
    let totalMaterialsDemand = 0

    simState.nodes.forEach(node => {
      node.resources.forEach(resource => {
        switch (resource.type) {
          case 'energy':
            totalEnergyOutput += resource.output
            totalEnergyDemand += resource.demand
            break
          case 'water':
            totalWaterOutput += resource.output
            totalWaterDemand += resource.demand
            break
          case 'materials':
            totalMaterialsOutput += resource.output
            totalMaterialsDemand += resource.demand
            break
        }
      })
    })

    // Apply grid efficiency to effective output
    // No links = no infrastructure = no energy delivery
    const gridEfficiency = simState.links.length > 0 ? simState.globalEfficiency / 100 : 0
    const effectiveEnergyOutput = totalEnergyOutput * gridEfficiency

    // Calculate access percentages (capped at 100%)
    const energyAccess = totalEnergyDemand > 0
      ? Math.min(100, (effectiveEnergyOutput / totalEnergyDemand) * 100)
      : 0

    const waterAccess = totalWaterDemand > 0
      ? Math.min(100, (totalWaterOutput / totalWaterDemand) * 100)
      : 0

    const materialsAccess = totalMaterialsDemand > 0
      ? Math.min(100, (totalMaterialsOutput / totalMaterialsDemand) * 100)
      : 0

    // Calculate humanityServed as average of all access metrics
    const humanityServed = (energyAccess + waterAccess + materialsAccess) / 3

    // Calculate Ecological Stress
    // Factors: Low efficiency increases stress, budget depletion increases stress
    const initialBudget = 5000000 // From simulatorStore initial value
    const budgetDepletion = 1 - (simState.globalEnergyBudget / initialBudget)
    const inefficiencyPenalty = simState.links.length > 0
      ? Math.max(0, 1 - (simState.globalEfficiency / 100))
      : 0.5

    // Stress formula: weighted combination of factors
    const ecologicalStress = Math.min(100,
      (budgetDepletion * 40) + (inefficiencyPenalty * 60)
    )

    // Ephemeralization Index: "doing more with less" (Fuller's concept)
    // Now calculated in simulatorStore as totalResourcesDelivered / totalResourcesConsumed
    const ephemeralizationIndex = simState.ephemeralizationIndex

    set({
      globalStats: {
        humanityServed,
        energyAccess,
        waterAccess,
        materialsAccess,
        ecologicalStress,
        ephemeralizationIndex
      }
    })
  }
}))
