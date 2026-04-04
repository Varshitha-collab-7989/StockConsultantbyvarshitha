import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import type { Stock } from '../../types';

interface PortfolioChartProps {
  portfolio: Stock[];
}

export const PortfolioChart = ({ portfolio }: PortfolioChartProps) => {
  if (portfolio.length === 0) return null;

  // Prepare data for the chart by mapping stock to its total value
  const data = portfolio.map(stock => ({
    name: stock.ticker,
    value: (stock.currentPrice || 0) * stock.quantity
  }));

  // A sleek, minimal color palette corresponding to the premium design
  const COLORS = ['#2563EB', '#3B82F6', '#60A5FA', '#93C5FD', '#BFDBFE', '#DBEAFE'];

  return (
    <div style={{ width: '100%', height: '300px' }}>
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={100}
            paddingAngle={5}
            dataKey="value"
            animationDuration={800}
            animationBegin={100}
          >
            {data.map((_, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip 
            formatter={(value: any) => `₹${Number(value).toLocaleString()}`} 
            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
          />
          <Legend verticalAlign="bottom" height={36} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
};
