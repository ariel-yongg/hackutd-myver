import type { Car } from "@/data/carDatabase"
import type { UserPreferences } from "@/context/SettingsContext"

/**
 * Map body style to car size (0-100 scale)
 * 0 = Compact, 25 = Mid-size, 50 = Full-size, 75+ = Large
 */
function getCarSizeFromBodyStyle(bodyStyle: string): number {
  const style = bodyStyle.toLowerCase()
  
  if (style.includes("sedan") || style.includes("coupe")) {
    return 30 // Compact to Mid-size
  } else if (style.includes("suv")) {
    return 70 // Large
  } else if (style.includes("truck")) {
    return 80 // Very Large
  } else if (style.includes("sports")) {
    return 40 // Mid-size (sports cars vary)
  }
  
  return 50 // Default to mid-size
}

/**
 * Calculate match percentage based on user preferences
 */
export function calculateMatchPercentage(
  car: Car,
  preferences: UserPreferences
): number {
  let totalScore = 0
  let maxScore = 0

  // 1. Price match (0-30 points)
  const priceWeight = 30
  maxScore += priceWeight
  if (car.price <= preferences.budget) {
    // Closer to budget = higher score
    const priceRatio = car.price / preferences.budget
    totalScore += priceWeight * (1 - priceRatio * 0.5) // Max 30, min 15 if at budget
  } else {
    // Over budget = penalty
    const overBudgetRatio = (car.price - preferences.budget) / preferences.budget
    totalScore += Math.max(0, priceWeight * (1 - overBudgetRatio * 2))
  }

  // 2. Car Size match (0-25 points)
  const carSize = getCarSizeFromBodyStyle(car.bodyStyle)
  const sizeWeight = 25
  maxScore += sizeWeight
  const sizeDifference = Math.abs(carSize - preferences.carSize)
  const sizeScore = sizeWeight * (1 - sizeDifference / 100) // Perfect match = 25, 50 diff = 12.5
  totalScore += Math.max(0, sizeScore)

  // 3. Fuel Economy match (0-25 points)
  const mpgWeight = 25
  maxScore += mpgWeight
  // Normalize MPG to 0-100 scale (assuming max 50 MPG for regular cars, 120 for electric)
  const normalizedMpg = Math.min(100, (car.mpg / 50) * 100)
  const mpgImportance = preferences.mpgImportance / 100
  const mpgScore = mpgWeight * (normalizedMpg / 100) * mpgImportance
  totalScore += mpgScore

  // 4. Sportiness match (0-20 points)
  const sportinessWeight = 20
  maxScore += sportinessWeight
  // Higher horsepower = more sporty (normalize to 0-100)
  const normalizedHorsepower = Math.min(100, (car.horsepower / 700) * 100)
  const sportinessPreference = preferences.sportiness / 100
  const sportinessDifference = Math.abs(normalizedHorsepower - sportinessPreference * 100)
  const sportinessScore = sportinessWeight * (1 - sportinessDifference / 100)
  totalScore += Math.max(0, sportinessScore)

  // Calculate final percentage
  const matchPercentage = Math.round((totalScore / maxScore) * 100)
  return Math.max(0, Math.min(100, matchPercentage)) // Clamp between 0-100
}

/**
 * Calculate match percentages for all cars based on preferences
 */
export function calculateMatchesForAllCars(
  cars: Car[],
  preferences: UserPreferences
): Car[] {
  return cars.map((car) => ({
    ...car,
    matchPercentage: calculateMatchPercentage(car, preferences),
  }))
}


