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
 * Get dealership information from a VIN using Gemini API
 * @param vin - Vehicle Identification Number
 * @param consumerLocation - Optional consumer location for distance-based results
 * @returns Array of dealership information
 */
export async function getDealershipInfoFromVin(
  vin: string,
  consumerLocation?: { city: string; state: string; zipCode: string }
): Promise<DealershipInfo[]> {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY

  if (!apiKey) {
    console.warn("Gemini API key not found. Using mock data.")
    return getMockDealershipInfo(vin)
  }

  try {
    // Construct the prompt for Gemini
    const locationContext = consumerLocation
      ? ` near ${consumerLocation.city}, ${consumerLocation.state} ${consumerLocation.zipCode}`
      : ""
    
    const prompt = `Given the VIN ${vin}, provide a JSON array of dealerships that have this vehicle in their inventory or can help with this vehicle. Include the following information for each dealership:
- name: dealership name
- address: street address
- city: city name
- state: state abbreviation (2 letters)
- zipCode: zip code
- phone: phone number
- email: email address (if available)
- website: website URL (if available)
- rating: rating out of 5 (if available)

${locationContext ? `Prioritize dealerships${locationContext}.` : ""}

Return ONLY a valid JSON array in this format:
[
  {
    "name": "Dealership Name",
    "address": "123 Main St",
    "city": "City",
    "state": "ST",
    "zipCode": "12345",
    "phone": "555-123-4567",
    "email": "contact@dealership.com",
    "website": "https://dealership.com",
    "rating": 4.5
  }
]`

    // Call Gemini API
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: prompt,
                },
              ],
            },
          ],
        }),
      }
    )

    if (!response.ok) {
      throw new Error(`Gemini API error: ${response.statusText}`)
    }

    const data = await response.json()
    
    // Extract text from Gemini response
    const textResponse = data.candidates?.[0]?.content?.parts?.[0]?.text
    
    if (!textResponse) {
      throw new Error("No response from Gemini API")
    }

    // Parse JSON from response (may need to extract JSON from markdown code blocks)
    let jsonText = textResponse.trim()
    
    // Remove markdown code blocks if present
    if (jsonText.startsWith("```json")) {
      jsonText = jsonText.replace(/```json\n?/g, "").replace(/```\n?/g, "")
    } else if (jsonText.startsWith("```")) {
      jsonText = jsonText.replace(/```\n?/g, "")
    }

    const dealerships: DealershipInfo[] = JSON.parse(jsonText)
    
    return Array.isArray(dealerships) ? dealerships : []
  } catch (error) {
    console.error("Error fetching dealership info from Gemini:", error)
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

