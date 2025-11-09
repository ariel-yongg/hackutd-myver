# Gemini API Integration

This application uses Google's Gemini API to fetch dealership information based on Vehicle Identification Numbers (VINs).

## Setup

1. Get a Gemini API key from [Google AI Studio](https://makersuite.google.com/app/apikey)

2. Create a `.env` file in the root directory:
   ```
   VITE_GEMINI_API_KEY=AIzaSyCLuC498qEEppYbNcGmX5yCAdk37V3y7Nw
   ```

3. The application will automatically use the API key when available. If no key is provided, it will fall back to mock data.

## How It Works

### VIN to Dealership Lookup

When a user clicks "Local Deals" on a car card:

1. The system checks if the car has a VIN
2. If a VIN exists, it calls the Gemini API to find dealerships that have or can help with that vehicle
3. The Gemini API returns dealership information including:
   - Name
   - Address
   - Contact information (phone, email, website)
   - Ratings
4. The consumer is automatically connected to all found vendors
5. Dealership information is displayed in the LocalDealsModal

### Consumer-Vendor Connection

- When dealerships are found for a VIN, the consumer is automatically connected to those vendors
- Connected vendors are stored in the consumer's `connectedVendors` array
- You can retrieve connected vendors using `getConnectedVendors(consumerId)`

## Usage Example

```typescript
import { getDealershipsFromVinAndConnect } from "@/services/vinDealershipService"

// Get dealerships for a VIN and connect consumer
const dealerships = await getDealershipsFromVinAndConnect(vin, consumerId)
```

## Data Structures

### Car
- Added `vin?: string` field to store Vehicle Identification Number

### Dealership
- Stores dealership information
- Tracks inventory (array of VINs)
- Can calculate distance from consumer location

### Consumer
- Stores consumer information
- Tracks `connectedVendors` (array of dealership IDs)
- Can store location for distance-based searches

## Adding VINs to Cars

To add VINs to existing cars, you can:

1. Update the `cars.json` file directly:
   ```json
   {
     "id": 1,
     "carName": "Toyota RAV4",
     "vin": "1HGBH41JXMN109186",
     ...
   }
   ```

2. Or use the `updateCar` function:
   ```typescript
   import { updateCar } from "@/data/carDatabase"
   
   updateCar(carId, { vin: "1HGBH41JXMN109186" })
   ```

## Notes

- The Gemini API integration includes error handling and falls back to mock data if the API call fails
- Distance calculation is currently mocked - in production, you'd want to use a proper geocoding service
- The system caches dealership information in the in-memory database to avoid redundant API calls


