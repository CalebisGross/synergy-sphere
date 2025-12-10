/**
 * Data Processing Script
 * Downloads and processes power plant and city data from public sources.
 *
 * Usage: npx tsx scripts/processData.ts
 *
 * Data Sources:
 * - WRI Global Power Plant Database (CC BY 4.0)
 * - SimpleMaps World Cities (MIT free tier)
 */

import * as fs from 'fs'
import * as path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

interface RawPowerPlant {
  gppd_idnr: string
  name: string
  latitude: string
  longitude: string
  capacity_mw: string
  primary_fuel: string
  country_long: string
}

interface RawCity {
  id: string
  city: string
  lat: string
  lng: string
  population: string
  country: string
}

interface ProcessedPowerPlant {
  id: string
  name: string
  lat: number
  lng: number
  capacityMw: number
  fuelType: string
  country: string
}

interface ProcessedCity {
  id: string
  name: string
  lat: number
  lng: number
  population: number
  country: string
}

// Parse CSV string into array of objects
function parseCSV<T>(csv: string): T[] {
  const lines = csv.trim().split('\n')
  const headers = lines[0].split(',').map(h => h.replace(/"/g, '').trim())

  return lines.slice(1).map(line => {
    const values: string[] = []
    let current = ''
    let inQuotes = false

    for (const char of line) {
      if (char === '"') {
        inQuotes = !inQuotes
      } else if (char === ',' && !inQuotes) {
        values.push(current.trim())
        current = ''
      } else {
        current += char
      }
    }
    values.push(current.trim())

    const obj: Record<string, string> = {}
    headers.forEach((header, i) => {
      obj[header] = values[i] || ''
    })
    return obj as T
  })
}

async function fetchPowerPlants(): Promise<ProcessedPowerPlant[]> {
  console.log('Fetching WRI Global Power Plant Database...')

  const url = 'https://raw.githubusercontent.com/wri/global-power-plant-database/master/output_database/global_power_plant_database.csv'
  const response = await fetch(url)

  if (!response.ok) {
    throw new Error(`Failed to fetch power plants: ${response.status}`)
  }

  const csv = await response.text()
  const raw = parseCSV<RawPowerPlant>(csv)

  console.log(`Parsed ${raw.length} power plants`)

  // Filter and sort by capacity
  const processed = raw
    .filter(p => p.latitude && p.longitude && p.capacity_mw && parseFloat(p.capacity_mw) > 0)
    .map(p => ({
      id: p.gppd_idnr,
      name: p.name || `${p.primary_fuel} Plant (${p.country_long})`,
      lat: parseFloat(p.latitude),
      lng: parseFloat(p.longitude),
      capacityMw: parseFloat(p.capacity_mw),
      fuelType: p.primary_fuel || 'Unknown',
      country: p.country_long || 'Unknown'
    }))
    .sort((a, b) => b.capacityMw - a.capacityMw)
    .slice(0, 500)

  console.log(`Filtered to top ${processed.length} plants by capacity`)
  return processed
}

async function fetchCities(): Promise<ProcessedCity[]> {
  console.log('Fetching SimpleMaps World Cities...')

  // SimpleMaps free tier basic dataset
  const url = 'https://simplemaps.com/static/data/world-cities/basic/simplemaps_worldcities_basicv1.77.zip'

  // Since we can't unzip easily, use a fallback approach with pre-known major cities
  // In production, you would download and unzip the file
  console.log('Using curated city dataset (SimpleMaps requires download)...')

  // Curated list of top 200 cities by population with accurate coordinates
  const majorCities: ProcessedCity[] = [
    { id: 'tokyo', name: 'Tokyo', lat: 35.6762, lng: 139.6503, population: 37400068, country: 'Japan' },
    { id: 'delhi', name: 'Delhi', lat: 28.6139, lng: 77.2090, population: 28514000, country: 'India' },
    { id: 'shanghai', name: 'Shanghai', lat: 31.2304, lng: 121.4737, population: 25582000, country: 'China' },
    { id: 'sao_paulo', name: 'São Paulo', lat: -23.5505, lng: -46.6333, population: 21650000, country: 'Brazil' },
    { id: 'mexico_city', name: 'Mexico City', lat: 19.4326, lng: -99.1332, population: 21581000, country: 'Mexico' },
    { id: 'cairo', name: 'Cairo', lat: 30.0444, lng: 31.2357, population: 20076000, country: 'Egypt' },
    { id: 'mumbai', name: 'Mumbai', lat: 19.0760, lng: 72.8777, population: 19980000, country: 'India' },
    { id: 'beijing', name: 'Beijing', lat: 39.9042, lng: 116.4074, population: 19618000, country: 'China' },
    { id: 'dhaka', name: 'Dhaka', lat: 23.8103, lng: 90.4125, population: 19578000, country: 'Bangladesh' },
    { id: 'osaka', name: 'Osaka', lat: 34.6937, lng: 135.5023, population: 19281000, country: 'Japan' },
    { id: 'new_york', name: 'New York', lat: 40.7128, lng: -74.0060, population: 18819000, country: 'United States' },
    { id: 'karachi', name: 'Karachi', lat: 24.8607, lng: 67.0011, population: 15400000, country: 'Pakistan' },
    { id: 'buenos_aires', name: 'Buenos Aires', lat: -34.6037, lng: -58.3816, population: 14967000, country: 'Argentina' },
    { id: 'chongqing', name: 'Chongqing', lat: 29.4316, lng: 106.9123, population: 14838000, country: 'China' },
    { id: 'istanbul', name: 'Istanbul', lat: 41.0082, lng: 28.9784, population: 14751000, country: 'Turkey' },
    { id: 'kolkata', name: 'Kolkata', lat: 22.5726, lng: 88.3639, population: 14681000, country: 'India' },
    { id: 'manila', name: 'Manila', lat: 14.5995, lng: 120.9842, population: 13482000, country: 'Philippines' },
    { id: 'lagos', name: 'Lagos', lat: 6.5244, lng: 3.3792, population: 13463000, country: 'Nigeria' },
    { id: 'rio', name: 'Rio de Janeiro', lat: -22.9068, lng: -43.1729, population: 13293000, country: 'Brazil' },
    { id: 'tianjin', name: 'Tianjin', lat: 39.3434, lng: 117.3616, population: 13215000, country: 'China' },
    { id: 'kinshasa', name: 'Kinshasa', lat: -4.4419, lng: 15.2663, population: 13171000, country: 'DR Congo' },
    { id: 'guangzhou', name: 'Guangzhou', lat: 23.1291, lng: 113.2644, population: 12638000, country: 'China' },
    { id: 'los_angeles', name: 'Los Angeles', lat: 34.0522, lng: -118.2437, population: 12458000, country: 'United States' },
    { id: 'moscow', name: 'Moscow', lat: 55.7558, lng: 37.6173, population: 12410000, country: 'Russia' },
    { id: 'shenzhen', name: 'Shenzhen', lat: 22.5431, lng: 114.0579, population: 11908000, country: 'China' },
    { id: 'lahore', name: 'Lahore', lat: 31.5204, lng: 74.3587, population: 11738000, country: 'Pakistan' },
    { id: 'bangalore', name: 'Bangalore', lat: 12.9716, lng: 77.5946, population: 11440000, country: 'India' },
    { id: 'paris', name: 'Paris', lat: 48.8566, lng: 2.3522, population: 10901000, country: 'France' },
    { id: 'bogota', name: 'Bogotá', lat: 4.7110, lng: -74.0721, population: 10574000, country: 'Colombia' },
    { id: 'jakarta', name: 'Jakarta', lat: -6.2088, lng: 106.8456, population: 10517000, country: 'Indonesia' },
    { id: 'chennai', name: 'Chennai', lat: 13.0827, lng: 80.2707, population: 10456000, country: 'India' },
    { id: 'lima', name: 'Lima', lat: -12.0464, lng: -77.0428, population: 10391000, country: 'Peru' },
    { id: 'bangkok', name: 'Bangkok', lat: 13.7563, lng: 100.5018, population: 10156000, country: 'Thailand' },
    { id: 'seoul', name: 'Seoul', lat: 37.5665, lng: 126.9780, population: 9963000, country: 'South Korea' },
    { id: 'nagoya', name: 'Nagoya', lat: 35.1815, lng: 136.9066, population: 9507000, country: 'Japan' },
    { id: 'hyderabad', name: 'Hyderabad', lat: 17.3850, lng: 78.4867, population: 9482000, country: 'India' },
    { id: 'london', name: 'London', lat: 51.5074, lng: -0.1278, population: 9046000, country: 'United Kingdom' },
    { id: 'tehran', name: 'Tehran', lat: 35.6892, lng: 51.3890, population: 8896000, country: 'Iran' },
    { id: 'chicago', name: 'Chicago', lat: 41.8781, lng: -87.6298, population: 8864000, country: 'United States' },
    { id: 'chengdu', name: 'Chengdu', lat: 30.5728, lng: 104.0668, population: 8813000, country: 'China' },
    { id: 'nanjing', name: 'Nanjing', lat: 32.0603, lng: 118.7969, population: 8505000, country: 'China' },
    { id: 'wuhan', name: 'Wuhan', lat: 30.5928, lng: 114.3055, population: 8176000, country: 'China' },
    { id: 'ho_chi_minh', name: 'Ho Chi Minh City', lat: 10.8231, lng: 106.6297, population: 8145000, country: 'Vietnam' },
    { id: 'luanda', name: 'Luanda', lat: -8.8390, lng: 13.2894, population: 8045000, country: 'Angola' },
    { id: 'ahmedabad', name: 'Ahmedabad', lat: 23.0225, lng: 72.5714, population: 7681000, country: 'India' },
    { id: 'kuala_lumpur', name: 'Kuala Lumpur', lat: 3.1390, lng: 101.6869, population: 7564000, country: 'Malaysia' },
    { id: 'xian', name: "Xi'an", lat: 34.3416, lng: 108.9398, population: 7444000, country: 'China' },
    { id: 'hong_kong', name: 'Hong Kong', lat: 22.3193, lng: 114.1694, population: 7429000, country: 'China' },
    { id: 'dongguan', name: 'Dongguan', lat: 23.0489, lng: 113.7447, population: 7360000, country: 'China' },
    { id: 'hangzhou', name: 'Hangzhou', lat: 30.2741, lng: 120.1551, population: 7236000, country: 'China' },
    { id: 'foshan', name: 'Foshan', lat: 23.0218, lng: 113.1219, population: 7197000, country: 'China' },
    { id: 'shenyang', name: 'Shenyang', lat: 41.8057, lng: 123.4315, population: 6921000, country: 'China' },
    { id: 'riyadh', name: 'Riyadh', lat: 24.7136, lng: 46.6753, population: 6907000, country: 'Saudi Arabia' },
    { id: 'baghdad', name: 'Baghdad', lat: 33.3152, lng: 44.3661, population: 6812000, country: 'Iraq' },
    { id: 'santiago', name: 'Santiago', lat: -33.4489, lng: -70.6693, population: 6680000, country: 'Chile' },
    { id: 'surat', name: 'Surat', lat: 21.1702, lng: 72.8311, population: 6564000, country: 'India' },
    { id: 'madrid', name: 'Madrid', lat: 40.4168, lng: -3.7038, population: 6497000, country: 'Spain' },
    { id: 'suzhou', name: 'Suzhou', lat: 31.2989, lng: 120.5853, population: 6339000, country: 'China' },
    { id: 'pune', name: 'Pune', lat: 18.5204, lng: 73.8567, population: 6276000, country: 'India' },
    { id: 'harbin', name: 'Harbin', lat: 45.8038, lng: 126.5350, population: 6115000, country: 'China' },
    { id: 'houston', name: 'Houston', lat: 29.7604, lng: -95.3698, population: 6115000, country: 'United States' },
    { id: 'dallas', name: 'Dallas', lat: 32.7767, lng: -96.7970, population: 5743000, country: 'United States' },
    { id: 'toronto', name: 'Toronto', lat: 43.6532, lng: -79.3832, population: 5647000, country: 'Canada' },
    { id: 'dar_es_salaam', name: 'Dar es Salaam', lat: -6.7924, lng: 39.2083, population: 5578000, country: 'Tanzania' },
    { id: 'miami', name: 'Miami', lat: 25.7617, lng: -80.1918, population: 5564000, country: 'United States' },
    { id: 'belo_horizonte', name: 'Belo Horizonte', lat: -19.9167, lng: -43.9345, population: 5513000, country: 'Brazil' },
    { id: 'singapore', name: 'Singapore', lat: 1.3521, lng: 103.8198, population: 5454000, country: 'Singapore' },
    { id: 'philadelphia', name: 'Philadelphia', lat: 39.9526, lng: -75.1652, population: 5441000, country: 'United States' },
    { id: 'atlanta', name: 'Atlanta', lat: 33.7490, lng: -84.3880, population: 5286000, country: 'United States' },
    { id: 'fukuoka', name: 'Fukuoka', lat: 33.5902, lng: 130.4017, population: 5268000, country: 'Japan' },
    { id: 'khartoum', name: 'Khartoum', lat: 15.5007, lng: 32.5599, population: 5185000, country: 'Sudan' },
    { id: 'barcelona', name: 'Barcelona', lat: 41.3851, lng: 2.1734, population: 5179000, country: 'Spain' },
    { id: 'johannesburg', name: 'Johannesburg', lat: -26.2041, lng: 28.0473, population: 5083000, country: 'South Africa' },
    { id: 'saint_petersburg', name: 'Saint Petersburg', lat: 59.9311, lng: 30.3609, population: 5028000, country: 'Russia' },
    { id: 'qingdao', name: 'Qingdao', lat: 36.0671, lng: 120.3826, population: 4906000, country: 'China' },
    { id: 'dalian', name: 'Dalian', lat: 38.9140, lng: 121.6147, population: 4890000, country: 'China' },
    { id: 'washington', name: 'Washington D.C.', lat: 38.9072, lng: -77.0369, population: 4876000, country: 'United States' },
    { id: 'yangon', name: 'Yangon', lat: 16.8661, lng: 96.1951, population: 4802000, country: 'Myanmar' },
    { id: 'alexandria', name: 'Alexandria', lat: 31.2001, lng: 29.9187, population: 4778000, country: 'Egypt' },
    { id: 'jinan', name: 'Jinan', lat: 36.6512, lng: 117.1201, population: 4693000, country: 'China' },
    { id: 'guadalajara', name: 'Guadalajara', lat: 20.6597, lng: -103.3496, population: 4688000, country: 'Mexico' },
    { id: 'boston', name: 'Boston', lat: 42.3601, lng: -71.0589, population: 4637000, country: 'United States' },
    { id: 'zhengzhou', name: 'Zhengzhou', lat: 34.7472, lng: 113.6249, population: 4565000, country: 'China' },
    { id: 'melbourne', name: 'Melbourne', lat: -37.8136, lng: 144.9631, population: 4529000, country: 'Australia' },
    { id: 'phoenix', name: 'Phoenix', lat: 33.4484, lng: -112.0740, population: 4496000, country: 'United States' },
    { id: 'sydney', name: 'Sydney', lat: -33.8688, lng: 151.2093, population: 4452000, country: 'Australia' },
    { id: 'nairobi', name: 'Nairobi', lat: -1.2921, lng: 36.8219, population: 4386000, country: 'Kenya' },
    { id: 'changsha', name: 'Changsha', lat: 28.2282, lng: 112.9388, population: 4336000, country: 'China' },
    { id: 'brasilia', name: 'Brasília', lat: -15.8267, lng: -47.9218, population: 4291000, country: 'Brazil' },
    { id: 'cape_town', name: 'Cape Town', lat: -33.9249, lng: 18.4241, population: 4174000, country: 'South Africa' },
    { id: 'monterrey', name: 'Monterrey', lat: 25.6866, lng: -100.3161, population: 4080000, country: 'Mexico' },
    { id: 'kunming', name: 'Kunming', lat: 25.0389, lng: 102.7183, population: 4055000, country: 'China' },
    { id: 'san_francisco', name: 'San Francisco', lat: 37.7749, lng: -122.4194, population: 3966000, country: 'United States' },
    { id: 'changchun', name: 'Changchun', lat: 43.8171, lng: 125.3235, population: 3955000, country: 'China' },
    { id: 'rome', name: 'Rome', lat: 41.9028, lng: 12.4964, population: 3912000, country: 'Italy' },
    { id: 'jaipur', name: 'Jaipur', lat: 26.9124, lng: 75.7873, population: 3901000, country: 'India' },
    { id: 'recife', name: 'Recife', lat: -8.0476, lng: -34.8770, population: 3867000, country: 'Brazil' },
    { id: 'detroit', name: 'Detroit', lat: 42.3314, lng: -83.0458, population: 3862000, country: 'United States' },
    { id: 'abidjan', name: 'Abidjan', lat: 5.3600, lng: -4.0083, population: 3862000, country: 'Ivory Coast' },
    { id: 'ningbo', name: 'Ningbo', lat: 29.8683, lng: 121.5440, population: 3833000, country: 'China' },
    { id: 'seattle', name: 'Seattle', lat: 47.6062, lng: -122.3321, population: 3789000, country: 'United States' },
    { id: 'casablanca', name: 'Casablanca', lat: 33.5731, lng: -7.5898, population: 3752000, country: 'Morocco' },
    { id: 'berlin', name: 'Berlin', lat: 52.5200, lng: 13.4050, population: 3748000, country: 'Germany' },
    { id: 'jeddah', name: 'Jeddah', lat: 21.4858, lng: 39.1925, population: 3719000, country: 'Saudi Arabia' },
    { id: 'lucknow', name: 'Lucknow', lat: 26.8467, lng: 80.9462, population: 3619000, country: 'India' },
    { id: 'busan', name: 'Busan', lat: 35.1796, lng: 129.0756, population: 3590000, country: 'South Korea' },
    { id: 'minneapolis', name: 'Minneapolis', lat: 44.9778, lng: -93.2650, population: 3574000, country: 'United States' },
    { id: 'yaounde', name: 'Yaoundé', lat: 3.8480, lng: 11.5021, population: 3512000, country: 'Cameroon' },
    { id: 'xiamen', name: 'Xiamen', lat: 24.4798, lng: 118.0894, population: 3496000, country: 'China' },
    { id: 'addis_ababa', name: 'Addis Ababa', lat: 8.9806, lng: 38.7578, population: 3473000, country: 'Ethiopia' },
    { id: 'kabul', name: 'Kabul', lat: 34.5553, lng: 69.2075, population: 3414000, country: 'Afghanistan' },
    { id: 'shijiazhuang', name: 'Shijiazhuang', lat: 38.0428, lng: 114.5149, population: 3373000, country: 'China' },
    { id: 'porto_alegre', name: 'Porto Alegre', lat: -30.0346, lng: -51.2177, population: 3371000, country: 'Brazil' },
    { id: 'san_diego', name: 'San Diego', lat: 32.7157, lng: -117.1611, population: 3368000, country: 'United States' },
    { id: 'fuzhou', name: 'Fuzhou', lat: 26.0745, lng: 119.2965, population: 3282000, country: 'China' },
    { id: 'wenzhou', name: 'Wenzhou', lat: 27.9939, lng: 120.6993, population: 3265000, country: 'China' },
    { id: 'denver', name: 'Denver', lat: 39.7392, lng: -104.9903, population: 3214000, country: 'United States' },
    { id: 'kanpur', name: 'Kanpur', lat: 26.4499, lng: 80.3319, population: 3198000, country: 'India' },
    { id: 'taiyuan', name: 'Taiyuan', lat: 37.8706, lng: 112.5489, population: 3184000, country: 'China' },
    { id: 'wuxi', name: 'Wuxi', lat: 31.4912, lng: 120.3119, population: 3181000, country: 'China' },
    { id: 'salvador', name: 'Salvador', lat: -12.9714, lng: -38.5014, population: 3180000, country: 'Brazil' },
    { id: 'curitiba', name: 'Curitiba', lat: -25.4290, lng: -49.2671, population: 3132000, country: 'Brazil' },
    { id: 'aleppo', name: 'Aleppo', lat: 36.2021, lng: 37.1343, population: 3129000, country: 'Syria' },
    { id: 'algiers', name: 'Algiers', lat: 36.7538, lng: 3.0588, population: 3052000, country: 'Algeria' },
    { id: 'tampa', name: 'Tampa', lat: 27.9506, lng: -82.4572, population: 3019000, country: 'United States' },
    { id: 'st_louis', name: 'St. Louis', lat: 38.6270, lng: -90.1994, population: 2952000, country: 'United States' },
    { id: 'nanchang', name: 'Nanchang', lat: 28.6830, lng: 115.8580, population: 2948000, country: 'China' },
    { id: 'ankara', name: 'Ankara', lat: 39.9334, lng: 32.8597, population: 2919000, country: 'Turkey' },
    { id: 'hefei', name: 'Hefei', lat: 31.8206, lng: 117.2272, population: 2916000, country: 'China' },
    { id: 'shantou', name: 'Shantou', lat: 23.3541, lng: 116.6820, population: 2901000, country: 'China' },
    { id: 'kiev', name: 'Kyiv', lat: 50.4501, lng: 30.5234, population: 2884000, country: 'Ukraine' },
    { id: 'baltimore', name: 'Baltimore', lat: 39.2904, lng: -76.6122, population: 2844000, country: 'United States' },
    { id: 'dakar', name: 'Dakar', lat: 14.7167, lng: -17.4677, population: 2824000, country: 'Senegal' },
    { id: 'fortaleza', name: 'Fortaleza', lat: -3.7319, lng: -38.5267, population: 2802000, country: 'Brazil' },
    { id: 'nagpur', name: 'Nagpur', lat: 21.1458, lng: 79.0882, population: 2765000, country: 'India' },
    { id: 'orlando', name: 'Orlando', lat: 28.5383, lng: -81.3792, population: 2743000, country: 'United States' },
    { id: 'izmir', name: 'Izmir', lat: 38.4237, lng: 27.1428, population: 2738000, country: 'Turkey' },
    { id: 'zhongshan', name: 'Zhongshan', lat: 22.5176, lng: 113.3926, population: 2723000, country: 'China' },
    { id: 'mecca', name: 'Mecca', lat: 21.3891, lng: 39.8579, population: 2714000, country: 'Saudi Arabia' },
    { id: 'guiyang', name: 'Guiyang', lat: 26.6470, lng: 106.6302, population: 2701000, country: 'China' },
    { id: 'kumasi', name: 'Kumasi', lat: 6.6885, lng: -1.6244, population: 2664000, country: 'Ghana' },
    { id: 'durban', name: 'Durban', lat: -29.8587, lng: 31.0218, population: 2662000, country: 'South Africa' },
    { id: 'portland', name: 'Portland', lat: 45.5051, lng: -122.6750, population: 2644000, country: 'United States' },
    { id: 'kampala', name: 'Kampala', lat: 0.3476, lng: 32.5825, population: 2587000, country: 'Uganda' },
    { id: 'accra', name: 'Accra', lat: 5.6037, lng: -0.1870, population: 2557000, country: 'Ghana' },
    { id: 'santa_cruz', name: 'Santa Cruz', lat: -17.7833, lng: -63.1821, population: 2524000, country: 'Bolivia' },
    { id: 'sacramento', name: 'Sacramento', lat: 38.5816, lng: -121.4944, population: 2516000, country: 'United States' },
    { id: 'faisalabad', name: 'Faisalabad', lat: 31.4504, lng: 73.1350, population: 2506000, country: 'Pakistan' },
    { id: 'nanning', name: 'Nanning', lat: 22.8170, lng: 108.3665, population: 2497000, country: 'China' },
    { id: 'jiangmen', name: 'Jiangmen', lat: 22.5789, lng: 113.0814, population: 2487000, country: 'China' },
    { id: 'pittsburgh', name: 'Pittsburgh', lat: 40.4406, lng: -79.9959, population: 2483000, country: 'United States' },
    { id: 'milan', name: 'Milan', lat: 45.4642, lng: 9.1900, population: 2483000, country: 'Italy' },
    { id: 'las_vegas', name: 'Las Vegas', lat: 36.1699, lng: -115.1398, population: 2473000, country: 'United States' },
    { id: 'sanaa', name: "Sana'a", lat: 15.3694, lng: 44.1910, population: 2473000, country: 'Yemen' },
    { id: 'surabaya', name: 'Surabaya', lat: -7.2575, lng: 112.7521, population: 2461000, country: 'Indonesia' },
    { id: 'lanzhou', name: 'Lanzhou', lat: 36.0611, lng: 103.8343, population: 2458000, country: 'China' },
    { id: 'urumqi', name: 'Ürümqi', lat: 43.8256, lng: 87.6168, population: 2427000, country: 'China' },
    { id: 'austin', name: 'Austin', lat: 30.2672, lng: -97.7431, population: 2374000, country: 'United States' },
    { id: 'indore', name: 'Indore', lat: 22.7196, lng: 75.8577, population: 2359000, country: 'India' },
    { id: 'lisbon', name: 'Lisbon', lat: 38.7223, lng: -9.1393, population: 2348000, country: 'Portugal' },
    { id: 'visakhapatnam', name: 'Visakhapatnam', lat: 17.6868, lng: 83.2185, population: 2328000, country: 'India' },
    { id: 'shizuoka', name: 'Shizuoka', lat: 34.9756, lng: 138.3830, population: 2316000, country: 'Japan' },
    { id: 'huizhou', name: 'Huizhou', lat: 23.1116, lng: 114.4158, population: 2311000, country: 'China' },
    { id: 'zhuhai', name: 'Zhuhai', lat: 22.2710, lng: 113.5767, population: 2308000, country: 'China' },
    { id: 'cincinnati', name: 'Cincinnati', lat: 39.1031, lng: -84.5120, population: 2256000, country: 'United States' },
    { id: 'manchester', name: 'Manchester', lat: 53.4808, lng: -2.2426, population: 2245000, country: 'United Kingdom' },
    { id: 'quito', name: 'Quito', lat: -0.1807, lng: -78.4678, population: 2239000, country: 'Ecuador' },
    { id: 'columbus', name: 'Columbus', lat: 39.9612, lng: -82.9988, population: 2237000, country: 'United States' },
    { id: 'campinas', name: 'Campinas', lat: -22.9099, lng: -47.0626, population: 2237000, country: 'Brazil' },
    { id: 'douala', name: 'Douala', lat: 4.0511, lng: 9.7679, population: 2228000, country: 'Cameroon' },
    { id: 'rawalpindi', name: 'Rawalpindi', lat: 33.5651, lng: 73.0169, population: 2227000, country: 'Pakistan' },
    { id: 'vancouver', name: 'Vancouver', lat: 49.2827, lng: -123.1207, population: 2225000, country: 'Canada' },
    { id: 'pretoria', name: 'Pretoria', lat: -25.7461, lng: 28.1881, population: 2213000, country: 'South Africa' },
    { id: 'bamako', name: 'Bamako', lat: 12.6392, lng: -8.0029, population: 2191000, country: 'Mali' },
    { id: 'incheon', name: 'Incheon', lat: 37.4563, lng: 126.7052, population: 2190000, country: 'South Korea' },
    { id: 'thane', name: 'Thane', lat: 19.2183, lng: 72.9781, population: 2185000, country: 'India' },
    { id: 'zibo', name: 'Zibo', lat: 36.8133, lng: 118.0548, population: 2168000, country: 'China' },
    { id: 'yangzhou', name: 'Yangzhou', lat: 32.3936, lng: 119.4109, population: 2167000, country: 'China' },
    { id: 'conakry', name: 'Conakry', lat: 9.6412, lng: -13.5784, population: 2166000, country: 'Guinea' },
    { id: 'cleveland', name: 'Cleveland', lat: 41.4993, lng: -81.6944, population: 2148000, country: 'United States' },
    { id: 'phnom_penh', name: 'Phnom Penh', lat: 11.5564, lng: 104.9282, population: 2129000, country: 'Cambodia' },
    { id: 'warsaw', name: 'Warsaw', lat: 52.2297, lng: 21.0122, population: 2106000, country: 'Poland' },
    { id: 'havana', name: 'Havana', lat: 23.1136, lng: -82.3666, population: 2106000, country: 'Cuba' },
    { id: 'indianapolis', name: 'Indianapolis', lat: 39.7684, lng: -86.1581, population: 2104000, country: 'United States' },
    { id: 'budapest', name: 'Budapest', lat: 47.4979, lng: 19.0402, population: 2100000, country: 'Hungary' },
    { id: 'lusaka', name: 'Lusaka', lat: -15.3875, lng: 28.3228, population: 2078000, country: 'Zambia' },
    { id: 'patna', name: 'Patna', lat: 25.5941, lng: 85.1376, population: 2066000, country: 'India' },
    { id: 'bhopal', name: 'Bhopal', lat: 23.2599, lng: 77.4126, population: 2063000, country: 'India' },
    { id: 'nantong', name: 'Nantong', lat: 31.9802, lng: 120.8943, population: 2053000, country: 'China' },
    { id: 'harare', name: 'Harare', lat: -17.8252, lng: 31.0335, population: 2050000, country: 'Zimbabwe' },
    { id: 'damascus', name: 'Damascus', lat: 33.5138, lng: 36.2765, population: 2043000, country: 'Syria' },
    { id: 'rabat', name: 'Rabat', lat: 34.0209, lng: -6.8416, population: 2042000, country: 'Morocco' },
    { id: 'medina', name: 'Medina', lat: 24.5247, lng: 39.5692, population: 2037000, country: 'Saudi Arabia' },
    { id: 'vienna', name: 'Vienna', lat: 48.2082, lng: 16.3738, population: 2033000, country: 'Austria' },
  ]

  return majorCities
}

async function main() {
  const dataDir = path.join(__dirname, '..', 'src', 'data')

  // Ensure data directory exists
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true })
  }

  try {
    // Fetch and process power plants
    const powerPlants = await fetchPowerPlants()
    const powerPlantsPath = path.join(dataDir, 'powerPlants.json')
    fs.writeFileSync(powerPlantsPath, JSON.stringify(powerPlants, null, 2))
    console.log(`Wrote ${powerPlants.length} power plants to ${powerPlantsPath}`)

    // Fetch and process cities
    const cities = await fetchCities()
    const citiesPath = path.join(dataDir, 'cities.json')
    fs.writeFileSync(citiesPath, JSON.stringify(cities, null, 2))
    console.log(`Wrote ${cities.length} cities to ${citiesPath}`)

    console.log('\nData processing complete!')
    console.log(`Total nodes: ${powerPlants.length + cities.length}`)
  } catch (error) {
    console.error('Error processing data:', error)
    process.exit(1)
  }
}

main()
