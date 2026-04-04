import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

import Stock from './models/Portfolio.js';

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB Connection (optional but scaffolded)
if (process.env.MONGO_URI) {
  mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log('✅ Connected to MongoDB'))
    .catch((err) => console.error('MongoDB connection error:', err));
} else {
  console.log('⚠️ MONGO_URI not found in .env, skipping DB connection.');
}

// Routes

// Get complete portfolio
app.get('/api/portfolio', async (req, res) => {
  try {
    const portfolio = await Stock.find({});
    // format to array of objects without mongoose metadata if needed
    res.json(portfolio);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch portfolio' });
  }
});

// Update portfolio (overwrite with latest state)
app.post('/api/portfolio', async (req, res) => {
  try {
    const { portfolio } = req.body;

    // Clear old state completely and insert new array
    await Stock.deleteMany({});

    // If portfolio is empty, just return success
    if (!portfolio || portfolio.length === 0) {
      return res.json({ message: 'Portfolio cleared' });
    }

    // Isolate just ticker and quantity because currentPrice/change is volatile
    const stocksToSave = portfolio.map(item => ({
      ticker: item.ticker,
      quantity: item.quantity
    }));

    await Stock.insertMany(stocksToSave);
    res.json({ message: 'Portfolio updated successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to save portfolio' });
  }
});

app.post('/api/advice', async (req, res) => {
  try {
    const { portfolioData } = req.body;

    if (!portfolioData) {
      return res.status(400).json({ error: "No portfolio data provided" });
    }

    const API_KEY = process.env.AI_API_KEY;
    const API_URL = process.env.AI_API_URL || 'https://oi-server.onrender.com/chat/completions';

    if (!API_KEY) {
      return res.status(500).json({ error: "Server missing AI API Key Configuration." });
    }

    // Helper functions specific to string calculation
    const calculateTotalValue = (stocks) => {
      return stocks.reduce((total, stock) => total + (stock.currentPrice || 0) * stock.quantity, 0);
    };

    // Forward the request to the secure AI endpoint
    const aiResponse = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${API_KEY}`
      },
      body: JSON.stringify({
        model: "openrouter/claude-sonnet-4",
        messages: [
          {
            role: "system",
            content: "You are a financial advisor specializing in Indian stock markets. Provide concise, actionable advice based on the user's portfolio. Focus on diversification, risk management, and market opportunities. Be specific about sectors and individual stocks when appropriate."
          },
          {
            role: "user",
            content: `Analyze this portfolio and provide investment advice: ${JSON.stringify(portfolioData)}. Total portfolio value: ₹${calculateTotalValue(portfolioData).toLocaleString()}.`
          }
        ]
      })
    });

    if (!aiResponse.ok) {
      const errorText = await aiResponse.text();
      console.error("AI Server Error:", aiResponse.status, errorText);
      throw new Error(`AI API request failed with status ${aiResponse.status}`);
    }

    const data = await aiResponse.json();
    const content = data.choices[0].message.content;

    // Send formatted struct
    res.json({
      advice: content.split('\n')[0] || "Consider reviewing your portfolio allocation",
      analysis: content,
      riskAssessment: "Moderate risk based on current market conditions",
      suggestedActions: [
        "Review sector allocation",
        "Consider adding defensive stocks",
        "Monitor market trends weekly"
      ]
    });

  } catch (error) {
    console.error("Endpoint handling failed:", error);
    res.status(500).json({ error: "Failed to generate AI advice", details: error.message });
  }
});

// Serve frontend static files
app.use(express.static(path.join(__dirname, '../dist')));

// Catch-all to serve React app
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../dist/index.html'));
});

// Start Server
app.listen(PORT, () => {
  console.log(`🚀 Backend server is running on http://localhost:${PORT}`);
});
