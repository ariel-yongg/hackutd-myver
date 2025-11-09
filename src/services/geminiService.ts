export interface DealershipInfo {
  name: string
  address: string
  city: string
  state: string
  zipCode: string
  phone: string
  email?: string
  website?: string
  rating?: number
}

export interface GeminiDealershipResponse {
  dealerships: DealershipInfo[]
}

/**
 * Get dealership information from a VIN using backend API (which calls Gemini)
 * @param vin - Vehicle Identification Number
 * @param consumerLocation - Optional consumer location for distance-based results
 * @returns Array of dealership information
 */
export async function getDealershipInfoFromVin(
  vin: string,
  consumerLocation?: { city: string; state: string; zipCode: string }
): Promise<DealershipInfo[]> {
  // Get backend URL from environment variable or use default
  // If VITE_BACKEND_URL is not set, use relative path for Vite proxy
  const backendUrl = import.meta.env.VITE_BACKEND_URL || ""

  try {
    // Call backend API
    const response = await fetch(`${backendUrl}/api/dealerships`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        vin,
        consumerLocation,
      }),
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      throw new Error(
        errorData.error || `Backend API error: ${response.statusText}`
      )
    }

    const data: GeminiDealershipResponse = await response.json()
    
    // Return dealerships from response
    return Array.isArray(data.dealerships) ? data.dealerships : []
  } catch (error) {
    console.error("Error fetching dealership info from backend:", error)
    console.error("Backend URL attempted:", backendUrl)
    console.error("This error will cause fallback to mock data. Check that:")
    console.error("1. Backend server is running on", backendUrl)
    console.error("2. Backend has a valid GEMINI_API_KEY in backend/.env")
    // Fallback to mock data on error
    return getMockDealershipInfo(vin)
  }
}

/**
 * Mock dealership data for development/testing
 */
function getMockDealershipInfo(vin: string): DealershipInfo[] {
  // Generate mock dealerships based on VIN characteristics
  const mockDealerships: DealershipInfo[] = [
    {
      name: "City Auto Sales",
      address: "123 Main Street",
      city: "Dallas",
      state: "TX",
      zipCode: "75201",
      phone: "(214) 555-0100",
      email: "sales@cityauto.com",
      website: "https://cityauto.com",
      rating: 4.5,
    },
    {
      name: "Premium Motors",
      address: "456 Oak Avenue",
      city: "Dallas",
      state: "TX",
      zipCode: "75202",
      phone: "(214) 555-0200",
      email: "info@premiummotors.com",
      website: "https://premiummotors.com",
      rating: 4.7,
    },
    {
      name: "AutoMax Dealership",
      address: "789 Elm Boulevard",
      city: "Plano",
      state: "TX",
      zipCode: "75023",
      phone: "(972) 555-0300",
      email: "contact@automax.com",
      website: "https://automax.com",
      rating: 4.3,
    },
    {
      name: "Best Buy Auto",
      address: "321 Pine Street",
      city: "Irving",
      state: "TX",
      zipCode: "75038",
      phone: "(972) 555-0400",
      email: "sales@bestbuyauto.com",
      website: "https://bestbuyauto.com",
      rating: 4.6,
    },
  ]

  return mockDealerships
}


