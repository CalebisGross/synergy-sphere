// Raw data from WRI Global Power Plant Database
export interface RawPowerPlant {
  gppd_idnr: string
  name: string
  latitude: number
  longitude: number
  capacity_mw: number
  primary_fuel: string
  country_long: string
}

// Raw data from SimpleMaps World Cities
export interface RawCity {
  id: string
  city: string
  lat: number
  lng: number
  population: number
  country: string
}

// Processed data for bundling
export interface ProcessedPowerPlant {
  id: string
  name: string
  lat: number
  lng: number
  capacityMw: number
  fuelType: string
  country: string
}

export interface ProcessedCity {
  id: string
  name: string
  lat: number
  lng: number
  population: number
  country: string
}
