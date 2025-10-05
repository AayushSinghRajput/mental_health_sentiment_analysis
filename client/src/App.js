import React, { useState } from "react";

function App() {
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const BASE_URL = process.env.REACT_APP_BACKEND_URL || "http://localhost:5000";

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setResult(null);

    if (!text.trim()) {
      setError("Please enter some text to analyze.");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch(`${BASE_URL}/predict`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });

      let data;
      try {
        data = await res.json();
      } catch (jsonErr) {
        throw new Error("Failed to parse response from server");
      }

      if (!res.ok) {
        throw new Error(data.error || "Prediction failed");
      }

      setResult(data);
    } catch (err) {
      setError(err.message || "An unknown error occurred");
    } finally {
      setLoading(false);
    }
  }

  const getSentimentColor = (label) => {
    if (!label) return '#94a3b8';
    
    switch (label.toLowerCase()) {
      case 'positive': 
      case 'pos': 
        return '#10b981';
      case 'negative': 
      case 'neg': 
        return '#ef4444';
      case 'neutral': 
      case 'neu': 
        return '#6366f1';
      default: 
        return '#94a3b8';
    }
  };

  const getSentimentIcon = (label) => {
    if (!label) return '😐';
    
    switch (label.toLowerCase()) {
      case 'positive': 
      case 'pos': 
        return '😊';
      case 'negative': 
      case 'neg': 
        return '😔';
      case 'neutral': 
      case 'neu': 
        return '😐';
      default: 
        return '😐';
    }
  };

  return (
    <div className="app">
      <div className="card">
        <header className="header">
          <div className="header-icon">🧠</div>
          <h1 className="title">Mental Health Sentiment Analysis</h1>
          <p className="subtitle">
            Express your thoughts and feelings to analyze emotional tone. 
            This tool helps identify language patterns that may indicate mental health states.
          </p>
        </header>

        <form onSubmit={handleSubmit} className="form">
          <div className="input-container">
            <label htmlFor="analysis-text" className="label">
              How are you feeling today?
            </label>
            <div className="textarea-wrapper">
              <textarea
                id="analysis-text"
                placeholder="Share what's on your mind... I've been feeling really stressed about work lately and it's affecting my sleep..."
                value={text}
                onChange={(e) => setText(e.target.value)}
                rows={5}
                className="textarea"
                disabled={loading}
                aria-describedby="text-input-help"
              />
              <div className="textarea-focus-border"></div>
            </div>
            <div id="text-input-help" className="help-text">
              💡 This analysis is automated and not a substitute for professional care.
            </div>
          </div>
          
          <div className="button-group">
            <button 
              type="submit" 
              className={`submit-button ${loading ? 'loading' : ''}`}
              disabled={loading}
              aria-busy={loading}
            >
              {loading ? (
                <>
                  <span className="spinner"></span>
                  Analyzing...
                </>
              ) : (
                <>
                  <span className="button-icon">🔍</span>
                  Analyze Sentiment
                </>
              )}
            </button>
            <button
              type="button"
              className="clear-button"
              onClick={() => {
                setText("");
                setResult(null);
                setError(null);
              }}
              disabled={loading}
            >
              <span className="button-icon">🗑️</span>
              Clear
            </button>
          </div>
        </form>

        {error && (
          <div className="error-message" role="alert">
            <div className="error-icon">⚠️</div>
            <div className="error-content">
              <strong>Error:</strong> {error}
            </div>
          </div>
        )}

        {result && (
          <div className="result-container">
            <h2 className="result-title">
              <span className="result-icon">📊</span>
              Analysis Results
            </h2>
            
            {result.topSentiment && (
              <div className="primary-result">
                <div className="primary-result-header">
                  <span className="primary-label">Primary Sentiment</span>
                  <div 
                    className="sentiment-badge"
                    style={{ 
                      backgroundColor: getSentimentColor(result.topSentiment) + '20',
                      color: getSentimentColor(result.topSentiment),
                      borderColor: getSentimentColor(result.topSentiment)
                    }}
                  >
                    <span className="sentiment-emoji">
                      {getSentimentIcon(result.topSentiment)}
                    </span>
                    {result.topSentiment}
                  </div>
                </div>
                {result.topScore && (
                  <div className="confidence-meter">
                    <div className="confidence-header">
                      <span>Confidence Level</span>
                      <span className="confidence-value">{result.topScore}%</span>
                    </div>
                    <div className="confidence-bar">
                      <div 
                        className="confidence-fill"
                        style={{ 
                          width: `${result.topScore}%`,
                          backgroundColor: getSentimentColor(result.topSentiment)
                        }}
                      ></div>
                    </div>
                  </div>
                )}
              </div>
            )}
            
            {result.sentiments && (
              <div className="detailed-results">
                <h3 className="detailed-title">Detailed Breakdown</h3>
                <div className="sentiment-grid">
                  {Object.entries(result.sentiments).map(([label, score]) => {
                    const color = getSentimentColor(label);
                    const emoji = getSentimentIcon(label);
                    
                    return (
                      <div key={label} className="sentiment-card">
                        <div className="sentiment-card-header">
                          <span className="sentiment-emoji">{emoji}</span>
                          <span 
                            className="sentiment-label"
                            style={{ color }}
                          >
                            {label}
                          </span>
                        </div>
                        <div className="sentiment-score">
                          {score}%
                        </div>
                        <div className="sentiment-progress">
                          <div 
                            className="sentiment-progress-fill"
                            style={{ 
                              width: `${score}%`,
                              backgroundColor: color
                            }}
                          ></div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <footer className="footer">
        <div className="footer-content">
          <div className="footer-icon">💙</div>
          <p>
            This tool uses AI for sentiment analysis. It is not a substitute for professional mental health care.
            If you're struggling, please reach out to a mental health professional or call a helpline.
          </p>
        </div>
      </footer>

      <style jsx>{`
        .app {
          min-height: 100vh;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 20px;
          font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', sans-serif;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: #1f2937;
        }

        .card {
          width: 100%;
          max-width: 800px;
          background: rgba(255, 255, 255, 0.95);
          backdrop-filter: blur(10px);
          padding: 2.5rem;
          border-radius: 24px;
          box-shadow: 
            0 20px 40px rgba(0, 0, 0, 0.1),
            0 0 0 1px rgba(255, 255, 255, 0.2);
          margin-bottom: 2rem;
          transition: all 0.3s ease;
        }

        .card:hover {
          transform: translateY(-2px);
          box-shadow: 
            0 25px 50px rgba(0, 0, 0, 0.15),
            0 0 0 1px rgba(255, 255, 255, 0.3);
        }

        .header {
          text-align: center;
          margin-bottom: 2.5rem;
        }

        .header-icon {
          font-size: 3rem;
          margin-bottom: 1rem;
          display: block;
        }

        .title {
          margin: 0 0 1rem 0;
          font-size: 2.25rem;
          font-weight: 800;
          background: linear-gradient(135deg, #667eea, #764ba2);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .subtitle {
          margin: 0;
          color: #6b7280;
          font-size: 1.1rem;
          line-height: 1.6;
          max-width: 600px;
          margin-left: auto;
          margin-right: auto;
        }

        .form {
          width: 100%;
        }

        .input-container {
          margin-bottom: 2rem;
        }

        .label {
          display: block;
          margin-bottom: 0.75rem;
          font-weight: 600;
          color: #374151;
          font-size: 1.1rem;
        }

        .textarea-wrapper {
          position: relative;
          margin-bottom: 0.5rem;
          margin-right:2rem;
        }

        .textarea {
          width: 100%;
          padding: 1.25rem;
          border-radius: 16px;
          border: 2px solid #e5e7eb;
          font-size: 1rem;
          resize: vertical;
          min-height: 140px;
          transition: all 0.3s ease;
          font-family: inherit;
          background: #ffffff;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
        }

        .textarea:focus {
          outline: none;
          border-color: #667eea;
          box-shadow: 0 4px 12px rgba(102, 126, 234, 0.1);
        }

        .textarea:disabled {
          background-color: #f9fafb;
          cursor: not-allowed;
        }

        .help-text {
          font-size: 0.9rem;
          color: #6b7280;
          margin-top: 0.5rem;
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .button-group {
          display: flex;
          gap: 1rem;
          flex-wrap: wrap;
        }

        .submit-button {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 1rem 2rem;
          border-radius: 16px;
          border: none;
          cursor: pointer;
          background: linear-gradient(135deg, #667eea, #764ba2);
          color: #ffffff;
          font-weight: 600;
          font-size: 1rem;
          transition: all 0.3s ease;
          box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
          position: relative;
          overflow: hidden;
        }

        .submit-button:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 6px 20px rgba(102, 126, 234, 0.4);
        }

        .submit-button:active:not(:disabled) {
          transform: translateY(0);
        }

        .submit-button.loading {
          background: #9ca3af;
          box-shadow: 0 4px 12px rgba(156, 163, 175, 0.3);
        }

        .submit-button:disabled {
          cursor: not-allowed;
        }

        .clear-button {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 1rem 2rem;
          border-radius: 16px;
          border: 2px solid #e5e7eb;
          cursor: pointer;
          background: transparent;
          color: #6b7280;
          font-weight: 600;
          font-size: 1rem;
          transition: all 0.3s ease;
        }

        .clear-button:hover:not(:disabled) {
          background: #f3f4f6;
          border-color: #d1d5db;
          transform: translateY(-1px);
        }

        .button-icon {
          font-size: 1.1rem;
        }

        .spinner {
          width: 18px;
          height: 18px;
          border: 2px solid transparent;
          border-top: 2px solid #ffffff;
          border-radius: 50%;
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }

        .error-message {
          display: flex;
          align-items: flex-start;
          gap: 0.75rem;
          margin-top: 1.5rem;
          padding: 1.25rem;
          border-radius: 16px;
          background: #fef2f2;
          color: #dc2626;
          border: 1px solid #fecaca;
          animation: slideIn 0.3s ease;
        }

        .error-icon {
          font-size: 1.25rem;
          flex-shrink: 0;
          margin-top: 0.1rem;
        }

        .error-content {
          flex: 1;
        }

        .result-container {
          margin-top: 2.5rem;
          padding: 2rem;
          border-radius: 20px;
          background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
          border: 1px solid #e2e8f0;
          animation: slideIn 0.5s ease;
        }

        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .result-title {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          margin: 0 0 1.5rem 0;
          font-size: 1.5rem;
          font-weight: 700;
          color: #1e293b;
        }

        .result-icon {
          font-size: 1.75rem;
        }

        .primary-result {
          margin-bottom: 2rem;
          padding: 1.5rem;
          border-radius: 16px;
          background: #ffffff;
          border: 1px solid #e2e8f0;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
        }

        .primary-result-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1rem;
          font-weight: 600;
          color: #374151;
        }

        .primary-label {
          font-size: 1.1rem;
        }

        .sentiment-badge {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.75rem 1.25rem;
          border-radius: 50px;
          font-weight: 600;
          font-size: 1.1rem;
          border: 2px solid;
          transition: all 0.3s ease;
        }

        .sentiment-emoji {
          font-size: 1.25rem;
        }

        .confidence-meter {
          margin-top: 1rem;
        }

        .confidence-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 0.5rem;
          font-weight: 500;
          color: #64748b;
        }

        .confidence-value {
          font-weight: 600;
          color: #1e293b;
        }

        .confidence-bar {
          width: 100%;
          height: 8px;
          border-radius: 4px;
          background: #e2e8f0;
          overflow: hidden;
        }

        .confidence-fill {
          height: 100%;
          border-radius: 4px;
          transition: width 1s ease-in-out;
          animation: fillAnimation 1s ease-in-out;
        }

        @keyframes fillAnimation {
          from { width: 0%; }
        }

        .detailed-results {
          margin-bottom: 1.5rem;
        }

        .detailed-title {
          margin: 0 0 1.5rem 0;
          font-size: 1.25rem;
          font-weight: 600;
          color: #374151;
        }

        .sentiment-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 1rem;
        }

        .sentiment-card {
          padding: 1.5rem;
          border-radius: 16px;
          background: #ffffff;
          border: 1px solid #e2e8f0;
          transition: all 0.3s ease;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
        }

        .sentiment-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 20px rgba(0, 0, 0, 0.1);
        }

        .sentiment-card-header {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          margin-bottom: 1rem;
        }

        .sentiment-label {
          font-weight: 600;
          font-size: 1.1rem;
          text-transform: capitalize;
        }

        .sentiment-score {
          font-size: 1.5rem;
          font-weight: 700;
          color: #1e293b;
          margin-bottom: 0.75rem;
        }

        .sentiment-progress {
          width: 100%;
          height: 6px;
          border-radius: 3px;
          background: #f1f5f9;
          overflow: hidden;
        }

        .sentiment-progress-fill {
          height: 100%;
          border-radius: 3px;
          transition: width 1s ease-in-out;
          animation: fillAnimation 1s ease-in-out;
        }

        .footer {
          text-align: center;
          max-width: 600px;
          color: rgba(255, 255, 255, 0.9);
          font-size: 0.9rem;
          line-height: 1.6;
        }

        .footer-content {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          background: rgba(255, 255, 255, 0.1);
          backdrop-filter: blur(10px);
          padding: 1.5rem;
          border-radius: 16px;
          border: 1px solid rgba(255, 255, 255, 0.2);
        }

        .footer-icon {
          font-size: 1.5rem;
          flex-shrink: 0;
        }

        @media (max-width: 768px) {
          .card {
            padding: 1.5rem;
          }
          
          .title {
            font-size: 1.75rem;
          }
          
          .button-group {
            flex-direction: column;
          }
          
          .submit-button, .clear-button {
            justify-content: center;
          }
          
          .sentiment-grid {
            grid-template-columns: 1fr;
          }
          
          .primary-result-header {
            flex-direction: column;
            gap: 1rem;
            align-items: flex-start;
          }
        }

        @media (max-width: 480px) {
          .app {
            padding: 1rem;
          }
          
          .card {
            padding: 1.25rem;
          }
          
          .title {
            font-size: 1.5rem;
          }
          
          .result-container {
            padding: 1.5rem;
          }
        }
      `}</style>
    </div>
  );
}

export default App;