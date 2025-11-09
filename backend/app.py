from dotenv import load_dotenv
import os
import json
import re
from flask import Flask, request, jsonify
from flask_cors import CORS
from google import genai  # Gemini SDK

# 1. Load the .env file
# Get the directory where this script is located
script_dir = os.path.dirname(os.path.abspath(__file__))
env_path = os.path.join(script_dir, '.env')
load_dotenv(env_path)

# 2. Get your API key
api_key = os.getenv("GEMINI_API_KEY")

if not api_key or api_key == "your_api_key_here":
    print("=" * 60)
    print("ERROR: GEMINI_API_KEY not configured!")
    print("Please set your actual Gemini API key in backend/.env file")
    print("Get your API key from: https://makersuite.google.com/app/apikey")
    print("=" * 60)
    raise ValueError("GEMINI_API_KEY not found in environment variables. Please set it in your .env file.")

# 3. Initialize Flask app
app = Flask(__name__)
CORS(app)  # Enable CORS for all routes

# 4. Initialize Gemini client
client = genai.Client(api_key=api_key)

@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({"status": "healthy"}), 200

@app.route('/api/dealerships', methods=['POST'])
def get_dealerships():
    """
    Get dealership information from a VIN using Gemini API
    
    Request body:
    {
        "vin": "string (required)",
        "consumerLocation": {
            "city": "string (optional)",
            "state": "string (optional)",
            "zipCode": "string (optional)"
        }
    }
    
    Returns:
    {
        "dealerships": [
            {
                "name": "string",
                "address": "string",
                "city": "string",
                "state": "string",
                "zipCode": "string",
                "phone": "string",
                "email": "string (optional)",
                "website": "string (optional)",
                "rating": "number (optional)"
            }
        ]
    }
    """
    try:
        data = request.get_json()
        
        if not data or 'vin' not in data:
            return jsonify({"error": "VIN is required"}), 400
        
        vin = data['vin']
        consumer_location = data.get('consumerLocation')
        
        # Construct the prompt for Gemini
        location_context = ""
        if consumer_location:
            city = consumer_location.get('city', '')
            state = consumer_location.get('state', '')
            zip_code = consumer_location.get('zipCode', '')
            if city or state or zip_code:
                location_parts = [p for p in [city, state, zip_code] if p]
                location_context = f" near {', '.join(location_parts)}"
        
        prompt = f"""Given the VIN {vin}, provide a JSON array of dealerships that have this vehicle in their inventory or can help with this vehicle. Include the following information for each dealership:
- name: dealership name
- address: street address
- city: city name
- state: state abbreviation (2 letters)
- zipCode: zip code
- phone: phone number
- email: email address (if available)
- website: website URL (if available)
- rating: rating out of 5 (if available)

{location_context if location_context else ""}

Return ONLY a valid JSON array in this format:
[
  {{
    "name": "Dealership Name",
    "address": "123 Main St",
    "city": "City",
    "state": "ST",
    "zipCode": "12345",
    "phone": "555-123-4567",
    "email": "contact@dealership.com",
    "website": "https://dealership.com",
    "rating": 4.5
  }}
]"""

        # Call Gemini API
        response = client.models.generate_content(
            model="gemini-1.5-flash",
            contents=prompt
        )
        
        # Extract text from response
        text_response = response.text.strip()
        
        if not text_response:
            return jsonify({"error": "No response from Gemini API"}), 500
        
        # Parse JSON from response (may need to extract JSON from markdown code blocks)
        json_text = text_response
        
        # Remove markdown code blocks if present
        if json_text.startswith("```json"):
            json_text = re.sub(r'```json\n?', '', json_text)
            json_text = re.sub(r'```\n?', '', json_text)
        elif json_text.startswith("```"):
            json_text = re.sub(r'```\n?', '', json_text)
        
        # Parse the JSON
        dealerships = json.loads(json_text)
        
        # Ensure it's a list
        if not isinstance(dealerships, list):
            dealerships = [dealerships] if dealerships else []
        
        return jsonify({"dealerships": dealerships}), 200
        
    except json.JSONDecodeError as e:
        return jsonify({"error": f"Failed to parse JSON response from Gemini: {str(e)}"}), 500
    except Exception as e:
        return jsonify({"error": f"Internal server error: {str(e)}"}), 500

@app.route('/api/generate', methods=['POST'])
def generate_content():
    """
    General content generation endpoint using Gemini
    
    Request body:
    {
        "prompt": "string (required)",
        "model": "string (optional, defaults to gemini-1.5-flash)"
    }
    
    Returns:
    {
        "text": "string"
    }
    """
    try:
        data = request.get_json()
        
        if not data or 'prompt' not in data:
            return jsonify({"error": "Prompt is required"}), 400
        
        prompt = data['prompt']
        model = data.get('model', 'gemini-1.5-flash')
        
        # Call Gemini API
        response = client.models.generate_content(
            model=model,
            contents=prompt
        )
        
        return jsonify({"text": response.text}), 200
        
    except Exception as e:
        return jsonify({"error": f"Internal server error: {str(e)}"}), 500

if __name__ == '__main__':
    port = int(os.getenv('PORT', 5000))
    # Use 127.0.0.1 instead of 0.0.0.0 to avoid firewall issues
    # Change to '0.0.0.0' if you need external access
    host = os.getenv('HOST', '127.0.0.1')
    print(f"Starting Flask server on http://{host}:{port}")
    print("If you encounter firewall issues, run add_firewall_rule.ps1 as Administrator")
    app.run(debug=True, host=host, port=port)

