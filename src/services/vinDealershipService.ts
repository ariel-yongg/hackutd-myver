import { getDealershipInfoFromVin, type DealershipInfo } from "./geminiService"
import {
  addDealership,
  getDealershipsByVin,
  type Dealership,
} from "@/data/dealershipDatabase"
import {
  connectConsumerToVendor,
  getConsumerById,
  type Consumer,
} from "@/data/consumerDatabase"

/**
 * Get or create dealerships from VIN and connect consumer to vendors
 * @param vin - Vehicle Identification Number
 * @param consumerId - Consumer ID to connect to vendors
 * @returns Array of dealerships
 */
export async function getDealershipsFromVinAndConnect(
  vin: string,
  consumerId: number
): Promise<Dealership[]> {
  // Check if we already have dealerships for this VIN
  let existingDealerships = getDealershipsByVin(vin)

  // If no existing dealerships, fetch from Gemini API
  if (existingDealerships.length === 0) {
    const consumer = getConsumerById(consumerId)
    const consumerLocation = consumer?.location

    // Get dealership info from Gemini
    const dealershipInfo = await getDealershipInfoFromVin(
      vin,
      consumerLocation
        ? {
            city: consumerLocation.city,
            state: consumerLocation.state,
            zipCode: consumerLocation.zipCode,
          }
        : undefined
    )

    // Convert Gemini response to dealerships and add to database
    existingDealerships = dealershipInfo.map((info) => {
      return addDealership({
        name: info.name,
        address: info.address,
        city: info.city,
        state: info.state,
        zipCode: info.zipCode,
        phone: info.phone,
        email: info.email,
        website: info.website,
        rating: info.rating,
        inventory: [vin], // Add this VIN to inventory
        distance: consumerLocation
          ? calculateDistance(
              consumerLocation.latitude,
              consumerLocation.longitude,
              info.city,
              info.state
            )
          : undefined,
      })
    })
  }

  // Connect consumer to all found vendors
  existingDealerships.forEach((dealership) => {
    connectConsumerToVendor(consumerId, dealership.id)
  })

  return existingDealerships
}

/**
 * Simple distance calculation (mock - in production, use proper geocoding)
 * This is a placeholder - you'd want to use a proper geocoding service
 */
function calculateDistance(
  lat1?: number,
  lon1?: number,
  city: string,
  state: string
): number | undefined {
  // Mock distance calculation
  // In production, use a geocoding API to get coordinates and calculate real distance
  if (lat1 === undefined || lon1 === undefined) {
    return undefined
  }

  // This is a simplified mock - replace with actual distance calculation
  // For now, return a random distance between 2-15 miles
  return Math.floor(Math.random() * 13) + 2
}

/**
 * Get dealerships for a VIN without connecting consumer
 * @param vin - Vehicle Identification Number
 * @returns Array of dealerships
 */
export async function getDealershipsFromVin(vin: string): Promise<Dealership[]> {
  let existingDealerships = getDealershipsByVin(vin)

  if (existingDealerships.length === 0) {
    const dealershipInfo = await getDealershipInfoFromVin(vin)

    existingDealerships = dealershipInfo.map((info) => {
      return addDealership({
        name: info.name,
        address: info.address,
        city: info.city,
        state: info.state,
        zipCode: info.zipCode,
        phone: info.phone,
        email: info.email,
        website: info.website,
        rating: info.rating,
        inventory: [vin],
      })
    })
  }

  return existingDealerships
}


