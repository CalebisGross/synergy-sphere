# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev      # Start development server with HMR
npm run build    # Type-check with tsc then build with Vite
npm run lint     # ESLint with zero warnings tolerance
npm run preview  # Preview production build
```

## Architecture

Synergy Sphere is a 3D globe-based resource logistics simulation built with React, Three.js, and Zustand.

### Core Layers

**3D Rendering** (`src/components/world/`)
- Uses `@react-three/fiber` Canvas with `@react-three/drei` helpers
- `Scene.tsx` - Root Three.js canvas with lighting, controls, and camera
- `Globe.tsx` - Rotating Earth group with axial tilt
- `LayerManager.tsx` - Conditionally renders visualization layers based on store state
- `DataLayer.tsx` / `ConnectivityLayer.tsx` - Node and link visualizations on the globe

**UI Overlays** (`src/components/ui/`)
- Absolute-positioned HUD components overlaying the 3D scene
- `GlobalDashboard.tsx` - Top metrics bar (energy budget, efficiency, link count)
- `OptimizationControls.tsx` - User interaction controls
- `InfoPanel.tsx` - Detailed information display

**State Management** (`src/store/`)
- `simulatorStore.ts` - Central simulation state: nodes, links, energy budget, geodesic calculations, MST optimization (Prim's algorithm), and tick-based simulation loop
- `layerStore.ts` - Toggle active visualization layers (energy-grid, human-needs, biomes, trade-routes)
- `scenarioStore.ts` - Game scenarios with win/loss conditions

### Key Concepts

**Nodes**: Geographic locations (lat/lng) with resource profiles (energy, water, materials). Types: generation, consumption, hub.

**Links**: Connections between nodes with distance-based efficiency loss and energy construction cost.

**Simulation Loop** (`SimulationLoop.tsx`): Uses `useFrame` to run `tick(deltaTime)` calculating net energy flow.

**Projections**: Supports globe (spherical) and map (Dymaxion/icosahedral via d3-geo-polygon) view modes. `getVector3()` in simulatorStore handles coordinate conversion.
