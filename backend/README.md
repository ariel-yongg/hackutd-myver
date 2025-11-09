# Backend API

This backend handles Gemini API calls securely, keeping the API key on the server side.

## Setup

1. Install Python dependencies:
   ```bash
   pip install -r requirements.txt
   ```

2. Create a `.env` file in the `backend` directory:
   ```bash
   cp .env.example .env
   ```

3. Add your Gemini API key to `.env`:
   ```
   GEMINI_API_KEY=your_api_key_here
   ```

4. Run the server:
   ```bash
   python app.py
   ```

The server will run on `http://localhost:5000` by default.

## API Endpoints

### Health Check
- **GET** `/health`
- Returns server health status

### Get Dealerships from VIN
- **POST** `/api/dealerships`
- **Request Body:**
  ```json
  {
    "vin": "1HGBH41JXMN109186",
    "consumerLocation": {
      "city": "Dallas",
      "state": "TX",
      "zipCode": "75201"
    }
  }
  ```
- **Response:**
  ```json
  {
    "dealerships": [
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
    ]
  }
  ```

### Generate Content
- **POST** `/api/generate`
- **Request Body:**
  ```json
  {
    "prompt": "Write a haiku about neural networks.",
    "model": "gemini-1.5-flash"
  }
  ```
- **Response:**
  ```json
  {
    "text": "Generated content here..."
  }
  ```

## Environment Variables

- `GEMINI_API_KEY` (required): Your Gemini API key
- `PORT` (optional): Server port (defaults to 5000)

