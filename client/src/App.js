import React, { useState } from "react";

function App() {
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  // Backend URL
  const BASE_URL = process.env.REACT_APP_BACKEND_URL || "http://localhost:5000";

  // Handle form submission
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

  // Get sentiment color based on label
  const getSentimentColor = (label) => {
    if (!label) return '#6b7280';
    
    switch (label.toLowerCase()) {
      // Standard sentiment labels
      case 'positive': return '#10b981'; // Green
      case 'negative': return '#ef4444'; // Red
      case 'neutral': return '#6366f1';  // Indigo
      
      // Labels from finiteautomata/bertweet-base-sentiment-analysis
      case 'pos': return '#10b981'; // Green
      case 'neg': return '#ef4444'; // Red
      case 'neu': return '#6366f1'; // Indigo
      
      // Default fallback
      default: return '#6b7280';    // Gray
    }
  };

  // The renderPredictions function has been removed and replaced with the bar chart visualization

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <header style={styles.header}>
          <h1 style={styles.title}>Mental Health Sentiment Analysis</h1>
          <p style={styles.subtitle}>
            Enter text to analyze its emotional tone and sentiment. This tool can help identify 
            patterns in language that may indicate mental health states.
          </p>
        </header>

        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.inputContainer}>
            <label htmlFor="analysis-text" style={styles.label}>
              How are you feeling today?
            </label>
            <textarea
              id="analysis-text"
              placeholder="Express your thoughts and feelings here..."
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={5}
              style={styles.textarea}
              disabled={loading}
              aria-describedby="text-input-help"
            />
            <div id="text-input-help" style={styles.helpText}>
              This analysis is automated and not a substitute for professional care.
            </div>
          </div>
          
          <div style={styles.buttonGroup}>
            <button 
              type="submit" 
              style={loading ? {...styles.submitButton, ...styles.buttonDisabled} : styles.submitButton}
              disabled={loading}
              aria-busy={loading}
            >
              {loading ? (
                <>
                  <span style={styles.spinner} aria-hidden="true"></span>
                  Analyzing...
                </>
              ) : "Analyze Sentiment"}
            </button>
            <button
              type="button"
              style={styles.clearButton}
              onClick={() => {
                setText("");
                setResult(null);
                setError(null);
              }}
              disabled={loading}
            >
              Clear
            </button>
          </div>
        </form>

        {error && (
          <div style={styles.error} role="alert">
            <svg style={styles.errorIcon} viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
            </svg>
            {error}
          </div>
        )}

        {result && (
          <div style={styles.resultContainer}>
            <h2 style={styles.resultTitle}>Analysis Results</h2>
            
            {result.topSentiment && (
              <div style={styles.primaryResult}>
                <div style={styles.primaryResultHeader}>
                  <span>Primary sentiment:</span>
                  <span 
                    style={{ 
                      ...styles.primaryLabel,
                      color: getSentimentColor(result.topSentiment)
                    }}
                  >
                    {result.topSentiment}
                  </span>
                </div>
                {result.topScore && (
                  <div style={styles.confidence}>
                    Confidence: {result.topScore}%
                  </div>
                )}
              </div>
            )}
            
            {result.sentiments && (
              <div style={styles.detailedResults}>
                <h3 style={styles.detailedTitle}>Sentiment Analysis</h3>
                <div style={styles.barChartContainer}>
                  {Object.entries(result.sentiments).map(([label, score]) => {
                    const color = getSentimentColor(label);
                    return (
                      <div key={label} style={styles.barChartItem}>
                        <div style={styles.barLabel}>{label}</div>
                        <div style={styles.barContainer}>
                          <div 
                            style={{
                              ...styles.barFill,
                              width: `${score}%`,
                              backgroundColor: color
                            }}
                          />
                          <span style={styles.barValue}>{score}%</span>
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

      <footer style={styles.footer}>
        <p>
          This tool uses AI for sentiment analysis. It is not a substitute for professional mental health care.
          If you're struggling, please reach out to a mental health professional.
        </p>
      </footer>
    </div>
  );
}

// ---------- Styles ----------
const styles = {
  container: {
    minHeight: "100vh",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    padding: "20px",
    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', sans-serif",
    background: "linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%)",
    color: "#1f2937",
  },
  card: {
    width: "100%",
    maxWidth: "800px",
    background: "#ffffff",
    padding: "2rem",
    borderRadius: "16px",
    boxShadow: "0 10px 25px rgba(0, 0, 0, 0.05), 0 5px 10px rgba(0, 0, 0, 0.05)",
    marginBottom: "2rem",
  },
  header: {
    textAlign: "center",
    marginBottom: "2rem",
  },
  title: {
    margin: "0 0 0.5rem 0",
    fontSize: "2rem",
    fontWeight: "700",
    color: "#1e40af",
  },
  subtitle: {
    margin: "0",
    color: "#6b7280",
    fontSize: "1rem",
    lineHeight: "1.5",
  },
  form: {
    width: "100%",
  },
  inputContainer: {
    marginBottom: "1.5rem",
  },
  label: {
    display: "block",
    marginBottom: "0.5rem",
    fontWeight: "500",
    color: "#374151",
  },
  textarea: {
    width: "100%",
    padding: "1rem",
    borderRadius: "12px",
    border: "2px solid #e5e7eb",
    fontSize: "1rem",
    resize: "vertical",
    minHeight: "120px",
    transition: "all 0.2s ease",
    fontFamily: "inherit",
  },
  helpText: {
    fontSize: "0.875rem",
    color: "#6b7280",
    marginTop: "0.5rem",
  },
  buttonGroup: {
    display: "flex",
    gap: "0.75rem",
    flexWrap: "wrap",
  },
  submitButton: {
    display: "flex",
    alignItems: "center",
    gap: "0.5rem",
    padding: "0.75rem 1.5rem",
    borderRadius: "12px",
    border: "none",
    cursor: "pointer",
    background: "#3b82f6",
    color: "#ffffff",
    fontWeight: "600",
    fontSize: "1rem",
    transition: "all 0.2s ease",
  },
  buttonDisabled: {
    background: "#93c5fd",
    cursor: "not-allowed",
  },
  clearButton: {
    padding: "0.75rem 1.5rem",
    borderRadius: "12px",
    border: "2px solid #e5e7eb",
    cursor: "pointer",
    background: "transparent",
    color: "#6b7280",
    fontWeight: "600",
    fontSize: "1rem",
    transition: "all 0.2s ease",
  },
  spinner: {
    width: "16px",
    height: "16px",
    border: "2px solid transparent",
    borderTop: "2px solid #ffffff",
    borderRadius: "50%",
    animation: "spin 1s linear infinite",
  },
  error: {
    display: "flex",
    alignItems: "center",
    gap: "0.5rem",
    marginTop: "1rem",
    padding: "1rem",
    borderRadius: "12px",
    background: "#fee2e2",
    color: "#b91c1c",
    fontWeight: "500",
  },
  errorIcon: {
    width: "20px",
    height: "20px",
    flexShrink: "0",
  },
  resultContainer: {
    marginTop: "2rem",
    padding: "1.5rem",
    borderRadius: "12px",
    background: "#f8fafc",
    border: "1px solid #e2e8f0",
  },
  resultTitle: {
    margin: "0 0 1rem 0",
    fontSize: "1.5rem",
    fontWeight: "600",
    color: "#1e293b",
  },
  primaryResult: {
    marginBottom: "1.5rem",
    padding: "1rem",
    borderRadius: "8px",
    background: "#ffffff",
    border: "1px solid #e2e8f0",
  },
  primaryResultHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "0.5rem",
    fontWeight: "500",
  },
  primaryLabel: {
    fontSize: "1.125rem",
    fontWeight: "600",
  },
  confidence: {
    color: "#64748b",
    fontSize: "0.875rem",
  },
  detailedResults: {
    marginBottom: "1.5rem",
  },
  detailedTitle: {
    margin: "0 0 1rem 0",
    fontSize: "1.125rem",
    fontWeight: "600",
    color: "#374151",
  },
  predictionsContainer: {
    display: "flex",
    flexDirection: "column",
    gap: "0.75rem",
  },
  predictionItem: {
    padding: "0.75rem",
    borderRadius: "8px",
    background: "#ffffff",
    border: "1px solid #e2e8f0",
  },
  predictionHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "0.5rem",
  },
  score: {
    fontWeight: "600",
    color: "#1e293b",
  },
  progressBar: {
    width: "100%",
    height: "8px",
    borderRadius: "4px",
    background: "#e2e8f0",
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: "4px",
    transition: "width 0.3s ease",
  },
  rawDetails: {
    marginTop: "1rem",
    borderRadius: "8px",
    overflow: "hidden",
  },
  rawSummary: {
    padding: "0.75rem",
    background: "#e2e8f0",
    cursor: "pointer",
    fontWeight: "500",
    listStyle: "none", // Remove default arrow
  },
  rawPre: {
    margin: "0",
    padding: "1rem",
    background: "#1e293b",
    color: "#e2e8f0",
    fontSize: "0.875rem",
    borderRadius: "0 0 8px 8px",
    overflow: "auto",
    maxHeight: "300px",
  },
  // Bar chart styles for sentiment visualization
  barChartContainer: {
    marginTop: "1rem",
    display: "flex",
    flexDirection: "column",
    gap: "1rem",
  },
  barChartItem: {
    display: "flex",
    alignItems: "center",
    gap: "1rem",
  },
  barLabel: {
    minWidth: "80px",
    fontWeight: "500",
    color: "#374151",
  },
  barContainer: {
    flex: 1,
    height: "24px",
    backgroundColor: "#f3f4f6",
    borderRadius: "12px",
    overflow: "hidden",
    position: "relative",
  },
  barFill: {
    height: "100%",
    transition: "width 0.6s ease",
  },
  barValue: {
    position: "absolute",
    right: "10px",
    top: "50%",
    transform: "translateY(-50%)",
    fontWeight: "600",
    fontSize: "0.875rem",
    color: "#fff",
    mixBlendMode: "difference",
  },
  footer: {
    textAlign: "center",
    maxWidth: "600px",
    color: "#64748b",
    fontSize: "0.875rem",
    lineHeight: "1.5",
  },
};

export default App;