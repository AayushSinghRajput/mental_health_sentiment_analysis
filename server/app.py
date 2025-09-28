# app.py
import os
import requests
from flask import Flask, request, jsonify
from flask_cors import CORS
from dotenv import load_dotenv

# Load environment variables from .env
load_dotenv()

app = Flask(__name__)
CORS(app)  # Allow cross-origin requests from frontend

# Hugging Face config
HF_API_TOKEN = os.getenv("HF_API_TOKEN")
HF_MODEL_ID = os.getenv("HF_MODEL_ID", "aayushsingrajput/mental_health_sentiment_analysis")
# Try the new inference endpoint pattern
HF_API_URL = f"https://huggingface.co/aayushsingrajput/mental_health_sentiment_analysis/{HF_MODEL_ID}"

# Verify token loaded
if not HF_API_TOKEN:
    app.logger.warning("⚠️ HF_API_TOKEN not set. Requests to Hugging Face will fail.")
else:
    app.logger.info(f"HF_API_TOKEN loaded: {HF_API_TOKEN[:5]}...")

headers = {
    "Authorization": f"Bearer {HF_API_TOKEN}" if HF_API_TOKEN else "",
    "Content-Type": "application/json",
    "Accept": "application/json",
}

@app.route("/health", methods=["GET"])
def health():
    """Simple health check endpoint"""
    return jsonify({"status": "ok"}), 200

@app.route("/test_hf", methods=["GET"])
def test_hf():
    """Test if Flask can reach Hugging Face API"""
    try:
        resp = requests.post(
            HF_API_URL,
            headers=headers,
            json={"inputs": "I feel anxious today"},
            timeout=30
        )
        return jsonify({
            "status_code": resp.status_code,
            "response": resp.json() if resp.status_code == 200 else resp.text
        })
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route("/predict", methods=["POST"])
def predict():
    """
    Predict endpoint:
    Request JSON: { "text": "I feel anxious and can't sleep." }
    Response JSON: { "predictions": [...], "label": "LABEL", "score": 0.98 }
    """
    data = request.get_json()
    if not data or "text" not in data:
        return jsonify({"error": "Please provide 'text' in JSON body"}), 400

    text = data["text"]
    payload = {"inputs": text}

    # Define fallback models to try if the main one fails
    models_to_try = [
        HF_API_URL,  # Try the configured model first
        "https://api-inference.huggingface.co/models/distilbert-base-uncased-finetuned-sst-2-english",  # Fallback 1
        "https://api-inference.huggingface.co/models/finiteautomata/bertweet-base-sentiment-analysis"   # Fallback 2
    ]
    
    last_exception = None
    last_resp = None
    
    # Try each model in sequence
    for model_url in models_to_try:
        try:
            app.logger.info(f"➡️ Sending request to HF API: {model_url}")
            resp = requests.post(model_url, headers=headers, json=payload, timeout=30)
            app.logger.info(f"⬅️ Hugging Face response code: {resp.status_code}")
            last_resp = resp
            
            # If successful, process and return the result
            if resp.status_code == 200:
                result = resp.json()
                
                # Normalize results into a simplified format for visualization
                normalized = {}
                sentiments = {}
                
                # Extract sentiment scores based on result format
                if isinstance(result, list) and result:
                    if isinstance(result[0], list) and result[0] and isinstance(result[0][0], dict):
                        # Format: [[{"label": "X", "score": 0.7}, ...]]
                        sentiments_data = result[0]
                    elif isinstance(result[0], dict):
                        # Format: [{"label": "X", "score": 0.7}, ...]
                        sentiments_data = result
                    else:
                        sentiments_data = []
                elif isinstance(result, dict):
                    # Some models might return a dict format
                    sentiments_data = result.get("results", [])
                else:
                    sentiments_data = []
                
                # Convert scores to percentages and create clean sentiment data
                for item in sentiments_data:
                    if isinstance(item, dict) and "label" in item and "score" in item:
                        label = item["label"]
                        # Convert score to percentage
                        percentage = round(item["score"] * 100, 2)
                        sentiments[label] = percentage
                
                # Find the highest sentiment
                top_sentiment = max(sentiments.items(), key=lambda x: x[1], default=(None, 0))
                
                # Build the response
                normalized["sentiments"] = sentiments
                normalized["topSentiment"] = top_sentiment[0]
                normalized["topScore"] = top_sentiment[1]
                # Keep model_used for debugging purposes
                normalized["model_used"] = model_url
                
                return jsonify(normalized), 200
                
            # If not successful, log and continue to the next model
            app.logger.warning(f"⚠️ Model {model_url} failed with status {resp.status_code}")
            
        except Exception as e:
            last_exception = e
            app.logger.warning(f"⚠️ Exception with model {model_url}: {str(e)}")
            continue
    
    # If we get here, all models failed
    app.logger.error("❌ All models failed")
    
    # Handle the error from the last attempt
    if last_resp is not None:
        try:
            error_text = last_resp.text
        except:
            error_text = "Could not extract response text"
            
        if isinstance(last_exception, requests.exceptions.HTTPError):
            app.logger.error(f"❌ HTTP error: {str(last_exception)} | Response: {error_text}")
            return jsonify({"error": "HTTP error", "details": str(last_exception), "response": error_text}), 502
        elif isinstance(last_exception, requests.exceptions.Timeout):
            app.logger.error("❌ Hugging Face API request timed out")
            return jsonify({"error": "Hugging Face API request timed out"}), 504
        elif isinstance(last_exception, requests.exceptions.ConnectionError):
            app.logger.error(f"❌ Connection error: {str(last_exception)}")
            return jsonify({"error": "Connection error to HF API", "details": str(last_exception)}), 502
        elif isinstance(last_exception, requests.exceptions.RequestException):
            app.logger.error(f"❌ General request exception: {str(last_exception)}")
            return jsonify({"error": "Failed to reach Hugging Face API", "details": str(last_exception)}), 502
        else:
            return jsonify({"error": "All models failed", "status_code": last_resp.status_code, "response": error_text}), 502
    else:
        app.logger.error(f"❌ Unexpected server error: {str(last_exception)}" if last_exception else "Unknown error")
        return jsonify({"error": "Failed to connect to any model API"}), 500

if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    app.run(host="0.0.0.0", port=port, debug=True)
