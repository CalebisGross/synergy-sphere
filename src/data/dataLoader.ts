import type { Node, ResourceProfile } from '../store/simulatorStore'
import powerPlantsData from './powerPlants.json'
import citiesData from './cities.json'
import type { ProcessedPowerPlant, ProcessedCity } from './types'

// Type assertions for imported JSON
const powerPlants = powerPlantsData as ProcessedPowerPlant[]
const cities = citiesData as ProcessedCity[]

// Conversion constants
// Power plants: MW capacity to TJ output (game-balanced scale)
// 1 MW operating at 40% capacity factor for a year ≈ 12.6 TJ
// We use a simplified factor of 10 for game balance
const MW_TO_TJ_FACTOR = 10

// Cities: Population to TJ demand
// Scaled to create balanced gameplay where supply ≈ demand
// First 100 plants (biggest in world) produce ~5M TJ
// First 50 cities (biggest in world) have ~600M population
// 600M × 0.01 = 6M TJ demand ≈ supply for balanced gameplay
const POPULATION_TO_TJ_DEMAND = 0.01

// Fuel type efficiency multipliers (affects output)
const FUEL_EFFICIENCY: Record<string, number> = {
  Hydro: 1.2,
  Nuclear: 1.1,
  Wind: 0.9,
  Solar: 0.85,
  Gas: 0.8,
  Coal: 0.7,
  Oil: 0.65,
  Biomass: 0.6,
  Geothermal: 0.9,
  Wave_and_Tidal: 0.7,
  Storage: 0.5,
  Cogeneration: 0.75,
  Petcoke: 0.6,
  Waste: 0.55,
  Other: 0.7,
}

export function convertPowerPlantToNode(plant: ProcessedPowerPlant): Node {
  const fuelEfficiency = FUEL_EFFICIENCY[plant.fuelType] || 0.7
  const energyOutput = Math.round(plant.capacityMw * MW_TO_TJ_FACTOR * fuelEfficiency)

  const resources: ResourceProfile[] = [
    {
      type: 'energy',
      output: energyOutput,
      demand: 0,
      currentLoad: 0,
    },
  ]

  // Hydro plants also manage water resources
  if (plant.fuelType === 'Hydro') {
    resources.push({
      type: 'water',
      output: Math.round(plant.capacityMw * 50),
      demand: 0,
      currentLoad: 0,
    })
  }

  return {
    id: `plant-${plant.id}`,
    name: plant.name,
    lat: plant.lat,
    lng: plant.lng,
    type: 'generation',
    resources,
  }
}

export function convertCityToNode(city: ProcessedCity): Node {
  const energyDemand = Math.max(1, Math.round(city.population * POPULATION_TO_TJ_DEMAND))
  const waterDemand = Math.max(1, Math.round(city.population * 0.00005))
  const materialsDemand = Math.max(1, Math.round(city.population * 0.00002))

  const resources: ResourceProfile[] = [
    {
      type: 'energy',
      output: 0,
      demand: energyDemand,
      currentLoad: 0,
    },
    {
      type: 'water',
      output: 0,
      demand: waterDemand,
      currentLoad: 0,
    },
    {
      type: 'materials',
      output: 0,
      demand: materialsDemand,
      currentLoad: 0,
    },
  ]

  return {
    id: `city-${city.id}`,
    name: city.name,
    lat: city.lat,
    lng: city.lng,
    type: 'consumption',
    resources,
  }
}

/**
 * Load all world data (500 power plants + 194 cities = 694 nodes)
 * Warning: May cause performance issues with MST optimization
 */
export function loadWorldData(): Node[] {
  const generationNodes = powerPlants.map(convertPowerPlantToNode)
  const consumptionNodes = cities.map(convertCityToNode)
  return [...generationNodes, ...consumptionNodes]
}

/**
 * Load a subset of world data for better performance
 * Default: 100 plants + 50 cities = 150 nodes (good for demo)
 */
export function loadWorldDataSubset(
  maxPlants: number = 100,
  maxCities: number = 50
): Node[] {
  const generationNodes = powerPlants.slice(0, maxPlants).map(convertPowerPlantToNode)
  const consumptionNodes = cities.slice(0, maxCities).map(convertCityToNode)
  return [...generationNodes, ...consumptionNodes]
}

/**
 * Get total counts of available data
 */
export function getDataCounts() {
  return {
    totalPlants: powerPlants.length,
    totalCities: cities.length,
    total: powerPlants.length + cities.length,
  }
}
