import type { Stock, AdviceResponse } from "./types";

export const fetchMarketData = async (ticker: string) => {
  try {
    // In a real implementation, this would call the Pathway API
    // For now, we'll use a mock with more realistic data
    const mockResponses: Record<string, { price: number; change: number; changePercent: number }> = {
      TCS: { price: 3250.75 + Math.random() * 100, change: 1.2 + Math.random() * 2, changePercent: 0.37 },
      INFY: { price: 1520.50 + Math.random() * 50, change: -0.8 + Math.random() * 1.5, changePercent: -0.52 },
      RELIANCE: { price: 2450.25 + Math.random() * 80, change: 2.1 + Math.random() * 1.8, changePercent: 0.86 },
      HDFCBANK: { price: 1450.80 + Math.random() * 40, change: 0.5 + Math.random() * 1.2, changePercent: 0.34 },
      ITC: { price: 420.35 + Math.random() * 20, change: -1.3 + Math.random() * 1.0, changePercent: -0.31 }
    };
    
    return mockResponses[ticker] || { price: 0, change: 0, changePercent: 0 };
  } catch (error) {
    console.error("Failed to fetch market data:", error);
    return { price: 0, change: 0, changePercent: 0 };
  }
};

export const calculateTotalValue = (stocks: Stock[]): number => {
  return stocks.reduce((total, stock) => {
    return total + (stock.currentPrice || 0) * stock.quantity;
  }, 0);
};

export const getHighestHolding = (stocks: Stock[]): string => {
  if (stocks.length === 0) return "N/A";
  
  const values = stocks.map(stock => (stock.currentPrice || 0) * stock.quantity);
  const maxIndex = values.indexOf(Math.max(...values));
  return `${stocks[maxIndex].ticker} (₹${values[maxIndex].toLocaleString()})`;
};

export const getAIAdvice = async (portfolioData: Stock[]): Promise<AdviceResponse> => {
  try {
    const response = await fetch('/api/advice', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ portfolioData })
    });

    if (!response.ok) {
      throw new Error(`Local backend request failed with status ${response.status}`);
    }

    const data = await response.json();
    
    // The backend now parses the AI struct for us
    return {
      advice: data.advice,
      analysis: data.analysis,
      riskAssessment: data.riskAssessment,
      suggestedActions: data.suggestedActions
    };
  } catch (error) {
    console.error("AI advice generation failed:", error);
    // Fallback to mock advice
    return {
      advice: "Consider reducing exposure to high-risk stocks and diversifying into IT sector",
      analysis: `Your portfolio shows concentration in ${portfolioData.length} stocks. 
      Total value: ₹${calculateTotalValue(portfolioData).toLocaleString()}. 
      Highest exposure: ${getHighestHolding(portfolioData)}. 
      Recommendation: Add 1-2 IT stocks like INFOSYS for better diversification.`,
      riskAssessment: "Moderate risk profile",
      suggestedActions: ["Diversify across sectors", "Review allocation quarterly"]
    };
  }
};
