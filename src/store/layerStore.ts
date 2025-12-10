import { create } from 'zustand'

export type LayerId = 'energy-grid' | 'human-needs' | 'biomes' | 'trade-routes'

interface LayerState {
    activeLayers: LayerId[]
    toggleLayer: (id: LayerId) => void
    isLayerActive: (id: LayerId) => boolean
}

export const useLayerStore = create<LayerState>((set, get) => ({
    activeLayers: ['energy-grid', 'human-needs', 'trade-routes'], // Default active

    toggleLayer: (id) => set((state) => {
        const isActive = state.activeLayers.includes(id)
        return {
            activeLayers: isActive
                ? state.activeLayers.filter(l => l !== id)
                : [...state.activeLayers, id]
        }
    }),

    isLayerActive: (id) => get().activeLayers.includes(id)
}))
