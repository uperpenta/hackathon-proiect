import { Paper, Typography, Box } from '@mui/material';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Area,
  ComposedChart
} from 'recharts';

interface PredictionChartProps {
  data: {
    date: string;
    predicted: number;
    confidence: number;
  }[];
  title?: string;
}

export function PredictionChart({ 
  data, 
  title = 'Predicții Rezervări - Următoarele 7 Zile' 
}: PredictionChartProps) {
  const chartData = data.map(item => ({
    ...item,
    dateLabel: new Date(item.date).toLocaleDateString('ro-RO', { 
      month: 'short', 
      day: 'numeric' 
    }),
    confidencePercent: (item.confidence * 100).toFixed(0)
  }));

  return (
    <Paper sx={{ p: 3 }}>
      <Typography variant="h6" gutterBottom sx={{ fontWeight: 600, mb: 3 }}>
        {title}
      </Typography>

      <ResponsiveContainer width="100%" height={300}>
        <ComposedChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#EBEBEB" />
          <XAxis 
            dataKey="dateLabel" 
            tick={{ fill: '#182359', fontSize: 12 }}
          />
          <YAxis 
            tick={{ fill: '#182359', fontSize: 12 }}
            label={{ 
              value: 'Număr Rezervări', 
              angle: -90, 
              position: 'insideLeft',
              style: { fill: '#182359', fontSize: 12 }
            }}
          />
          <Tooltip 
            contentStyle={{
              backgroundColor: 'white',
              border: '1px solid #DBE5FF',
              borderRadius: 8,
              padding: 12
            }}
            formatter={(value: any, name: string) => {
              if (name === 'predicted') return [value, 'Predicție'];
              if (name === 'confidencePercent') return [`${value}%`, 'Confidență'];
              return [value, name];
            }}
          />
          
          {/* Confidence interval as area */}
          <Area
            type="monotone"
            dataKey="predicted"
            fill="#DBE5FF"
            stroke="none"
            opacity={0.3}
          />
          
          {/* Prediction line */}
          <Line
            type="monotone"
            dataKey="predicted"
            stroke="#005D8F"
            strokeWidth={3}
            dot={{ fill: '#005D8F', r: 5 }}
            activeDot={{ r: 7 }}
          />
        </ComposedChart>
      </ResponsiveContainer>

      <Box sx={{ mt: 2, textAlign: 'center' }}>
        <Typography variant="caption" color="text.secondary">
          Predicțiile sunt bazate pe datele istorice și tendințele curente
        </Typography>
      </Box>
    </Paper>
  );
}
