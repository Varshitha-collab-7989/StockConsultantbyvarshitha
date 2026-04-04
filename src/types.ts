export interface Stock {
  ticker: string;
  quantity: number;
  currentPrice?: number;
  change?: number;
  changePercent?: number;
}

export interface AdviceResponse {
  advice: string;
  analysis: string;
  riskAssessment: string;
  suggestedActions: string[];
}
