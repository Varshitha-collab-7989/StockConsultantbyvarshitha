import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./components/ui/Card";
import { Button } from "./components/ui/Button";
import { Input } from "./components/ui/Input";
import { Label } from "./components/ui/Label";
import type { Stock, AdviceResponse } from "./types";
import { fetchMarketData, getAIAdvice, calculateTotalValue } from "./api";
import { PortfolioChart } from "./components/ui/PortfolioChart";

const StockConsultantAgent = () => {
  const [portfolio, setPortfolio] = useState<Stock[]>([]);
  const [newTicker, setNewTicker] = useState("");
  const [newQuantity, setNewQuantity] = useState("");
  const [advice, setAdvice] = useState<AdviceResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isFetchingMarketData, setIsFetchingMarketData] = useState(false);
  const [usageStats, setUsageStats] = useState({
    portfoliosAnalyzed: 0,
    adviceGenerated: 0,
    totalCost: 0
  });

  // Load portfolio from MongoDB on mount
  useEffect(() => {
    fetch('/api/portfolio')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) {
          setPortfolio(data);
        }
      })
      .catch(err => console.error("Failed to load portfolio:", err));
  }, []);

  const savePortfolio = async (newPortfolio: Stock[]) => {
    try {
      await fetch('/api/portfolio', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ portfolio: newPortfolio })
      });
    } catch (err) {
      console.error("Failed to save portfolio:", err);
    }
  };

  useEffect(() => {
    const updateMarketData = async () => {
      if (portfolio.length === 0) return;
      
      setIsFetchingMarketData(true);
      try {
        const updatedPortfolio = await Promise.all(
          portfolio.map(async (stock) => {
            const marketData = await fetchMarketData(stock.ticker);
            return {
              ...stock,
              currentPrice: marketData.price,
              change: marketData.change,
              changePercent: marketData.changePercent
            };
          })
        );
        
        setPortfolio(updatedPortfolio);
      } catch (error) {
        console.error("Failed to update market data:", error);
      } finally {
        setIsFetchingMarketData(false);
      }
    };

    const interval = setInterval(updateMarketData, 30000);
    updateMarketData();

    return () => clearInterval(interval);
  }, [portfolio.length]);

  const addStock = async () => {
    if (newTicker && newQuantity && !isNaN(Number(newQuantity)) && Number(newQuantity) > 0) {
      const ticker = newTicker.toUpperCase();
      setIsFetchingMarketData(true);
      
      try {
        const marketData = await fetchMarketData(ticker);
        const newPortfolio = [...portfolio, {
          ticker,
          quantity: Number(newQuantity),
          currentPrice: marketData.price,
          change: marketData.change,
          changePercent: marketData.changePercent
        }];
        setPortfolio(newPortfolio);
        savePortfolio(newPortfolio);
        setNewTicker("");
        setNewQuantity("");
      } catch (error) {
        console.error("Failed to add stock:", error);
      } finally {
        setIsFetchingMarketData(false);
      }
    }
  };

  const removeStock = (index: number) => {
    const newPortfolio = portfolio.filter((_, i) => i !== index);
    setPortfolio(newPortfolio);
    savePortfolio(newPortfolio);
  };

  const analyzePortfolio = async () => {
    if (portfolio.length === 0) return;
    
    setIsLoading(true);
    
    try {
      const aiAdvice = await getAIAdvice(portfolio);
      setAdvice(aiAdvice);
      
      setUsageStats(prev => ({
        portfoliosAnalyzed: prev.portfoliosAnalyzed + 1,
        adviceGenerated: prev.adviceGenerated + 1,
        totalCost: prev.totalCost + 2.99
      }));
    } catch (error) {
      console.error("Analysis failed:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const getPortfolioPerformance = () => {
    const totalChange = portfolio.reduce((sum, stock) => {
      return sum + ((stock.change || 0) * stock.quantity);
    }, 0);
    
    const totalValue = calculateTotalValue(portfolio);
    return totalValue > 0 ? (totalChange / totalValue) * 100 : 0;
  };

  return (
    <div className="layout-container">
      <div className="content-wrapper">
        <header className="header-section">
          <h1>Stock Consultant Agent</h1>
          <p className="subtitle">
            Get AI-powered investment advice with live market data integration
          </p>
        </header>

        <div className="main-grid">
          {/* Portfolio Input Section */}
          <Card>
            <CardHeader>
              <CardTitle>Your Portfolio</CardTitle>
              <CardDescription>
                Add stocks you currently hold to get personalized advice
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="input-group">
                <div className="flex-grow">
                  <Label htmlFor="ticker">Stock Ticker</Label>
                  <Input
                    id="ticker"
                    placeholder="Stock ticker (e.g., TCS)"
                    value={newTicker}
                    onChange={(e: any) => setNewTicker(e.target.value)}
                  />
                </div>
                <div className="input-qty">
                  <Label htmlFor="quantity">Quantity</Label>
                  <Input
                    id="quantity"
                    type="number"
                    placeholder="Qty"
                    value={newQuantity}
                    onChange={(e: any) => setNewQuantity(e.target.value)}
                  />
                </div>
                <div className="align-end">
                  <Button onClick={addStock} disabled={isFetchingMarketData}>
                    {isFetchingMarketData ? "Adding..." : "Add"}
                  </Button>
                </div>
              </div>

              {portfolio.length > 0 && (
                <div className="summary-box">
                  <div className="summary-header">
                    <span className="summary-label">Portfolio Value</span>
                    <span className="summary-value">
                      ₹{calculateTotalValue(portfolio).toLocaleString()}
                    </span>
                  </div>
                  <div className={`summary-perf ${getPortfolioPerformance() >= 0 ? 'text-green' : 'text-red'}`}>
                    {getPortfolioPerformance() >= 0 ? '↗' : '↘'} {Math.abs(getPortfolioPerformance()).toFixed(2)}%
                  </div>
                </div>
              )}

              {portfolio.length > 0 && (
                <div className="summary-box mt-4 bg-white">
                  <PortfolioChart portfolio={portfolio} />
                </div>
              )}

              {portfolio.length > 0 ? (
                <div className="list-container">
                  {portfolio.map((stock, index) => (
                    <div key={index} className="list-item">
                      <div>
                        <div className="stock-ticker">{stock.ticker}</div>
                        <div className="stock-qty">
                          {stock.quantity} shares
                        </div>
                      </div>
                      <div className="stock-price-col">
                        <div className="stock-total">
                          ₹{((stock.currentPrice || 0) * stock.quantity).toLocaleString()}
                        </div>
                        <div className={`stock-change ${stock.changePercent && stock.changePercent >= 0 ? 'text-green' : 'text-red'}`}>
                          {stock.changePercent && stock.changePercent >= 0 ? '↗' : '↘'} {Math.abs(stock.changePercent || 0).toFixed(2)}%
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        onClick={() => removeStock(index)}
                      >
                        Remove
                      </Button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="empty-state">
                  No stocks added yet. Start by adding your holdings above.
                </div>
              )}

              <Button 
                onClick={analyzePortfolio} 
                disabled={portfolio.length === 0 || isLoading}
                className="w-full mt-4"
                variant="default"
              >
                {isLoading ? "Analyzing..." : "Get AI Advice (₹2.99)"}
              </Button>
            </CardContent>
          </Card>

          {/* Results Section */}
          <div className="results-column">
            <Card>
              <CardHeader>
                <CardTitle>Investment Advice</CardTitle>
                <CardDescription>
                  AI-powered recommendations based on your portfolio
                </CardDescription>
              </CardHeader>
              <CardContent>
                {advice ? (
                  <div className="advice-container">
                    <div className="advice-highlight">
                      <h3>Key Recommendation</h3>
                      <p>{advice.advice}</p>
                    </div>
                    
                    <div className="advice-section">
                      <h3>Risk Assessment</h3>
                      <p>{advice.riskAssessment}</p>
                    </div>
                    
                    <div className="advice-detailed">
                      <h3>Detailed Analysis</h3>
                      <p>{advice.analysis}</p>
                    </div>
                    
                    <div className="advice-actions">
                      <h3>Suggested Actions</h3>
                      <ul>
                        {advice.suggestedActions.map((action, index) => (
                          <li key={index}>{action}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                ) : (
                  <div className="empty-state">
                    {portfolio.length === 0 
                      ? "Add stocks to your portfolio to get advice"
                      : "Click 'Get Advice' to analyze your portfolio with AI"
                    }
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Usage Stats */}
            <Card>
              <CardHeader>
                <CardTitle>Usage &amp; Billing</CardTitle>
                <CardDescription>
                  Track your consultations and costs
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="stats-grid">
                  <div className="stat-item">
                    <div className="stat-value">{usageStats.portfoliosAnalyzed}</div>
                    <div className="stat-label">Portfolios Analyzed</div>
                  </div>
                  <div className="stat-item">
                    <div className="stat-value">{usageStats.adviceGenerated}</div>
                    <div className="stat-label">Advice Generated</div>
                  </div>
                  <div className="stat-item">
                    <div className="stat-value">₹{usageStats.totalCost.toFixed(2)}</div>
                    <div className="stat-label">Total Cost</div>
                  </div>
                </div>
                <div className="stats-info">
                  <p>💰 Portfolio analysis: ₹2.99 each</p>
                  <p>📊 Live market data updates every 30 seconds</p>
                  <p>🤖 AI-powered analysis using advanced models</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StockConsultantAgent;
