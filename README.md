# Mental Health Sentiment Analysis

A web application for analyzing text to detect mental health sentiment using Hugging Face models.

## Project Structure

```
mentalhealthsentimentanalysis/
├── client/                 # React frontend
│   ├── public/             # Static files
│   └── src/                # React source code
└── server/                 # Flask backend
    ├── app.py              # Main server code
    ├── requirements.txt    # Python dependencies
    └── .env.example        # Environment variables template
```

## Setup Instructions

### Server Setup

1. Navigate to the server directory:
   ```
   cd server
   ```

2. Install dependencies:
   ```
   pip install -r requirements.txt
   ```

3. Set up environment variables:
   ```
   cp .env.example .env
   ```
   
4. Edit `.env` and add your Hugging Face API token:
   ```
   HF_API_TOKEN=your_huggingface_token_here
   ```

5. Start the server:
   ```
   python app.py
   ```

### Client Setup

1. Navigate to the client directory:
   ```
   cd client
   ```

2. Install dependencies:
   ```
   npm install
   ```

3. Start the development server:
   ```
   npm start
   ```

## Environment Variables

### Server Environment Variables

Create a `.env` file in the `server/` directory with the following:

```
HF_API_TOKEN=your_huggingface_token_here
HF_MODEL_ID=finiteautomata/bertweet-base-sentiment-analysis
PORT=5000
```

Note: You can obtain a Hugging Face API token by signing up at [huggingface.co](https://huggingface.co) and generating a token in your account settings.

## Available Models

The application can use any of the following models for sentiment analysis:

1. `finiteautomata/bertweet-base-sentiment-analysis` (default)
2. `distilbert-base-uncased-finetuned-sst-2-english`

## Security Notes

- Never commit your `.env` file with sensitive tokens to the repository
- The application includes a fallback system if the primary model is unavailable