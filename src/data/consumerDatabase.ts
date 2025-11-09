export interface Consumer {
  id: number
  name: string
  email: string
  phone?: string
  location?: {
    city: string
    state: string
    zipCode: string
    latitude?: number
    longitude?: number
  }
  connectedVendors: number[] // Array of dealership IDs
  preferences?: {
    maxDistance?: number // Maximum distance in miles
    preferredBrands?: string[]
  }
}

// In-memory database for consumers
let consumers: Consumer[] = []

// Get all consumers
export function getAllConsumers(): Consumer[] {
  return [...consumers]
}

// Get consumer by ID
export function getConsumerById(id: number): Consumer | undefined {
  return consumers.find((c) => c.id === id)
}

// Get consumer by email
export function getConsumerByEmail(email: string): Consumer | undefined {
  return consumers.find((c) => c.email === email)
}

// Add a new consumer
export function addConsumer(consumer: Omit<Consumer, "id">): Consumer {
  const newId = Math.max(...consumers.map((c) => c.id), 0) + 1
  const newConsumer: Consumer = {
    ...consumer,
    id: newId,
  }
  consumers.push(newConsumer)
  return newConsumer
}

// Update a consumer
export function updateConsumer(
  id: number,
  updates: Partial<Omit<Consumer, "id">>
): Consumer | null {
  const index = consumers.findIndex((c) => c.id === id)
  if (index === -1) return null

  consumers[index] = { ...consumers[index], ...updates }
  return consumers[index]
}

// Connect consumer to vendor (dealership)
export function connectConsumerToVendor(
  consumerId: number,
  vendorId: number
): boolean {
  const consumer = getConsumerById(consumerId)
  if (!consumer) return false

  if (!consumer.connectedVendors.includes(vendorId)) {
    consumer.connectedVendors.push(vendorId)
    return true
  }
  return false
}

// Disconnect consumer from vendor
export function disconnectConsumerFromVendor(
  consumerId: number,
  vendorId: number
): boolean {
  const consumer = getConsumerById(consumerId)
  if (!consumer) return false

  const index = consumer.connectedVendors.indexOf(vendorId)
  if (index > -1) {
    consumer.connectedVendors.splice(index, 1)
    return true
  }
  return false
}

// Get connected vendors for a consumer
export function getConnectedVendors(consumerId: number): number[] {
  const consumer = getConsumerById(consumerId)
  return consumer ? consumer.connectedVendors : []
}


