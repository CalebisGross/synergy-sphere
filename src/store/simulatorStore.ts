import { create } from 'zustand'
import { geoAitoff } from 'd3-geo-projection' // Fallback if Polygon fails, but we'll try to find the polyhedral one
// Note: d3-geo-polygon might not have types. We use 'any' or just standard math if needed.
// Actually, standard d3-geo-projection has 'geoAitoff' which is adequate, but 'geoPolyhedralWaterman' or similar is closer.
// For TRUE Dymaxion, we need d3-geo-polygon.
import { geoIcosahedral } from 'd3-geo-polygon'

// Constants
const EARTH_RADIUS_KM = 6371
const COST_PER_KM_JOULES = 50 // Reduced from 500 to make connections affordable
const BASE_EFFICIENCY_LOSS_PER_1000KM = 0.05 // 5% loss per 1000km transmission

export type ResourceType = 'energy' | 'water' | 'materials'

export interface ResourceProfile {
    type: ResourceType
    output: number // Capacity (e.g., TJ for energy, ML for water)
    demand: number // Requirement
    currentLoad: number // Active throughput
}

export interface Node {
    id: string
    name: string
    lat: number
    lng: number
    // Primary classification for visualization
    type: 'generation' | 'consumption' | 'hub'
    resources: ResourceProfile[]
}

export type Link = {
    id: string
    sourceId: string
    targetId: string
    distanceKm: number
    efficiency: number // 0-1
    active: boolean
}

interface SimulatorState {
    // Finite Resources
    globalEnergyBudget: number // Total available Joules for infrastructure
    materialsStockpile: number // Tonnes of raw materials

    // Topology
    nodes: Node[]
    links: Link[]
    selectedNodeId: string | null

    // Metrics
    globalEfficiency: number // Output / Input (Target > 1.0 for synergy)
    ephemeralizationIndex: number // Doing more with less

    // Actions
    calculateGeodesicDistance: (lat1: number, lon1: number, lat2: number, lon2: number) => number
    constructLink: (sourceId: string, targetId: string) => void
    selectNode: (id: string | null) => void
    optimizeTopology: () => void // The "Solver"
    resetSimulation: () => void
    tick: (deltaTime: number) => void

    // Visualization State
    viewMode: 'globe' | 'map'
    setViewMode: (mode: 'globe' | 'map') => void
    // Projection Helper
    getVector3: (lat: number, lng: number, radius?: number) => { x: number, y: number, z: number }
}

// Haversine Formula
function getDistanceFromLatLonInKm(lat1: number, lon1: number, lat2: number, lon2: number) {
    const dLat = (lat2 - lat1) * (Math.PI / 180)
    const dLon = (lon2 - lon1) * (Math.PI / 180)
    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2)
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
    return EARTH_RADIUS_KM * c
}

// Dymaxion (Airocean) Projection Setup
// We scale it to fit our PlaneGeometry (roughly width 4, height 2)
const dymaxionProjection = geoIcosahedral()
    .scale(0.8) // Adjust scale to fit 
    .translate([0, 0])

export const useSimulatorStore = create<SimulatorState>((set, get) => ({
    globalEnergyBudget: 5000000, // Increased to 5M
    materialsStockpile: 1000000, // 1M Tonnes

    nodes: [
        {
            id: 'n1', name: 'Sahara Solar Array', lat: 23.4162, lng: 25.6628, type: 'generation',
            resources: [
                { type: 'energy', output: 50000, demand: 0, currentLoad: 0 },
                { type: 'water', output: 0, demand: 2000, currentLoad: 0 }
            ]
        },
        {
            id: 'n2', name: 'London Metro Hub', lat: 51.5074, lng: -0.1278, type: 'consumption',
            resources: [
                { type: 'energy', output: 0, demand: 15000, currentLoad: 0 },
                { type: 'water', output: 0, demand: 5000, currentLoad: 0 }
            ]
        },
        {
            id: 'n3', name: 'Tokyo Grid', lat: 35.6762, lng: 139.6503, type: 'consumption',
            resources: [
                { type: 'energy', output: 1000, demand: 20000, currentLoad: 0 },
                { type: 'materials', output: 5000, demand: 10000, currentLoad: 0 }
            ]
        },
        {
            id: 'n4', name: 'Amazon Hydro', lat: -3.4653, lng: -62.2159, type: 'generation',
            resources: [
                { type: 'energy', output: 30000, demand: 0, currentLoad: 0 },
                { type: 'water', output: 50000, demand: 0, currentLoad: 0 }
            ]
        },
        {
            id: 'n5', name: 'NY Metro Hub', lat: 40.7128, lng: -74.0060, type: 'consumption',
            resources: [
                { type: 'energy', output: 0, demand: 18000, currentLoad: 0 },
                { type: 'materials', output: 0, demand: 8000, currentLoad: 0 }
            ]
        },
    ],
    links: [],
    selectedNodeId: null,

    globalEfficiency: 0,
    ephemeralizationIndex: 0,

    viewMode: 'globe',

    setViewMode: (mode) => set({ viewMode: mode }),

    calculateGeodesicDistance: getDistanceFromLatLonInKm,

    getVector3: (lat: number, lng: number, radius: number = 1) => {
        const mode = get().viewMode

        if (mode === 'map') {
            // Dymaxion Projection (D3)
            // Input: [lon, lat] in degrees
            // Output: [x, y]
            const [x, y] = dymaxionProjection([lng, lat]) || [0, 0]

            // Map D3 coordinates to our Three.js world scale
            // D3 usually returns pixels, but with scale=1/translate=0 it's simpler.
            // We need to tune this scaling factor to match the Icosahedron Mesh size.
            return { x: x * 2.5, y: y * 2.5, z: 0 }
        } else {
            // Spherical Projection
            const phi = (90 - lat) * (Math.PI / 180)
            const theta = (lng + 180) * (Math.PI / 180)
            const x = -(radius * Math.sin(phi) * Math.cos(theta))
            const z = radius * Math.sin(phi) * Math.sin(theta)
            const y = radius * Math.cos(phi)
            return { x, y, z }
        }
    },

    selectNode: (id) => set({ selectedNodeId: id }),

    constructLink: (sourceId, targetId) => set((state) => {
        // 1. Validate Geometry
        const source = state.nodes.find(n => n.id === sourceId)
        const target = state.nodes.find(n => n.id === targetId)
        if (!source || !target) return state

        // 2. Physical Cost Calculation
        const dist = getDistanceFromLatLonInKm(source.lat, source.lng, target.lat, target.lng)
        const energyCost = Math.floor(dist * COST_PER_KM_JOULES)

        // 3. Check Budget
        if (state.globalEnergyBudget < energyCost) {
            console.warn("Insufficient Energy Budget for Construction")
            return state
        }

        // 4. Physics: Efficiency Loss over distance
        const efficiency = Math.max(0.1, 1 - (dist / 1000) * BASE_EFFICIENCY_LOSS_PER_1000KM)

        // 5. Commit Construction
        const newLink: Link = {
            id: `link-${Date.now()}`,
            sourceId,
            targetId,
            distanceKm: dist,
            efficiency,
            active: true
        }

        return {
            links: [...state.links, newLink],
            globalEnergyBudget: state.globalEnergyBudget - energyCost,
            // Recalculate global metrics
            globalEfficiency: (state.globalEfficiency + efficiency) / (state.links.length + 1)
        }
    }),

    optimizeTopology: () => set((state) => {
        // Prim's Algorithm for Minimum Spanning Tree (MST)
        // Goal: Connect all nodes with the minimum total geodesic distance (Energy Cost).

        const nodes = state.nodes
        if (nodes.length < 2) return {}

        const visited = new Set<string>()
        const mstLinks: Link[] = []
        let totalCost = 0

        // Start with the first node (arbitrary for MST)
        visited.add(nodes[0].id)

        // Repeat until all nodes are visited
        while (visited.size < nodes.length) {
            let minEdge: { source: string, target: string, distance: number } | null = null
            let minDistance = Infinity

            // Find the shortest edge connecting a visited node to an unvisited node
            // Note: In a production system with N > 1000, we would use a Priority Queue (Min-Heap).
            // For N < 50, this simple double-loop O(V*E) is sufficient and more readable.
            for (const visitedId of visited) {
                const source = nodes.find(n => n.id === visitedId)!

                for (const potentialTarget of nodes) {
                    if (!visited.has(potentialTarget.id)) {
                        const dist = getDistanceFromLatLonInKm(source.lat, source.lng, potentialTarget.lat, potentialTarget.lng)

                        if (dist < minDistance) {
                            minDistance = dist
                            minEdge = { source: visitedId, target: potentialTarget.id, distance: dist }
                        }
                    }
                }
            }

            if (minEdge) {
                // Add the edge to the MST
                visited.add(minEdge.target)

                // Calculate Energy Cost
                const cost = minEdge.distance * COST_PER_KM_JOULES
                totalCost += cost

                // Create the Link
                mstLinks.push({
                    id: `link-${minEdge.source}-${minEdge.target}-${Date.now()}`,
                    sourceId: minEdge.source,
                    targetId: minEdge.target,
                    distanceKm: minEdge.distance,
                    efficiency: 1.0 - (minEdge.distance / 1000) * BASE_EFFICIENCY_LOSS_PER_1000KM,
                    active: true
                })
            } else {
                // Graph is disconnected (should not happen if all nodes are reachable)
                break
            }
        }

        // Apply to State if Affordable
        if (state.globalEnergyBudget >= totalCost) {

            // Calculate Global Efficiency
            // New Formula: (Total Demand Met) / (Total Energy Cost of Grid)
            const totalCapacity = nodes.reduce((acc, n) => {
                const energyProfile = n.resources.find(r => r.type === 'energy')
                return acc + (energyProfile ? energyProfile.output : 0)
            }, 0)

            return {
                links: mstLinks,
                globalEnergyBudget: state.globalEnergyBudget - totalCost,
                globalEfficiency: (totalCapacity / (totalCost || 1)) * 100
            }
        } else {
            console.warn("Insufficient Intuition (Budget) for Global Optimal Topology")
            return {} // Change nothing
        }
    }),

    resetSimulation: () => set({ links: [], globalEnergyBudget: 5000000 }),

    tick: (deltaTime: number) => set((state) => {
        // 1. Calculate Total Potential Generation (TJ/sec)
        const totalGeneration = state.nodes.reduce((sum, node) => {
            const energy = node.resources.find(r => r.type === 'energy')
            return sum + (energy && node.type === 'generation' ? energy.output : 0)
        }, 0)

        // 2. Calculate Total Demand (TJ/sec)
        const totalDemand = state.nodes.reduce((sum, node) => {
            const energy = node.resources.find(r => r.type === 'energy')
            return sum + (energy && node.type === 'consumption' ? energy.demand : 0)
        }, 0)

        // 3. Efficiency Factor
        const gridEfficiency = state.links.length > 0 ? state.globalEfficiency : 0.5

        // 4. Net Calculation
        const netFlow = (totalGeneration * gridEfficiency) - totalDemand

        const newBudget = state.globalEnergyBudget + (netFlow * deltaTime)

        return {
            globalEnergyBudget: Math.max(0, newBudget)
        }
    })
}))
