export interface Dealership {
  id: number
  name: string
  address: string
  city: string
  state: string
  zipCode: string
  phone: string
  email?: string
  website?: string
  distance?: number // Distance in miles from consumer location
  rating?: number // Rating out of 5
  inventory: string[] // Array of VINs this dealership has
}

// In-memory database for dealerships
let dealerships: Dealership[] = []

// Get all dealerships
export function getAllDealerships(): Dealership[] {
  return [...dealerships]
}

// Get dealership by ID
export function getDealershipById(id: number): Dealership | undefined {
  return dealerships.find((d) => d.id === id)
}

// Get dealerships by VIN
export function getDealershipsByVin(vin: string): Dealership[] {
  return dealerships.filter((d) => d.inventory.includes(vin))
}

// Add a new dealership
export function addDealership(dealership: Omit<Dealership, "id">): Dealership {
  const newId = Math.max(...dealerships.map((d) => d.id), 0) + 1
  const newDealership: Dealership = {
    ...dealership,
    id: newId,
  }
  dealerships.push(newDealership)
  return newDealership
}

// Update a dealership
export function updateDealership(
  id: number,
  updates: Partial<Omit<Dealership, "id">>
): Dealership | null {
  const index = dealerships.findIndex((d) => d.id === id)
  if (index === -1) return null

  dealerships[index] = { ...dealerships[index], ...updates }
  return dealerships[index]
}

// Delete a dealership
export function deleteDealership(id: number): boolean {
  const index = dealerships.findIndex((d) => d.id === id)
  if (index === -1) return false

  dealerships.splice(index, 1)
  return true
}

// Search dealerships by name or location
export function searchDealerships(query: string): Dealership[] {
  const lowerQuery = query.toLowerCase()
  return dealerships.filter(
    (d) =>
      d.name.toLowerCase().includes(lowerQuery) ||
      d.city.toLowerCase().includes(lowerQuery) ||
      d.state.toLowerCase().includes(lowerQuery) ||
      d.address.toLowerCase().includes(lowerQuery)
  )
}


