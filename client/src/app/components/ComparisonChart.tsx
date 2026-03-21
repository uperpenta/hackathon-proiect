import { Paper, Typography, Box, ToggleButtonGroup, ToggleButton } from '@mui/material';
import { useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';

interface ComparisonData {
  label: string;
  current: number;
  previous: number;
}

interface ComparisonChartProps {
  data: ComparisonData[];
  title?: string;
  currentLabel?: string;
  previousLabel?: string;
}

export function ComparisonChart({
  data,
  title = 'Comparație Perioadă Curentă vs Anterioară',
  currentLabel = 'Curent',
  previousLabel = 'Anterior'
}: ComparisonChartProps) {
  const [view, setView] = useState<'bars' | 'change'>('bars');

  const changeData = data.map(item => ({
    label: item.label,
    change: ((item.current - item.previous) / item.previous * 100).toFixed(1),
    changeValue: item.current - item.previous
  }));

  return (
    <Paper sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h6" sx={{ fontWeight: 600 }}>
          {title}
        </Typography>

        <ToggleButtonGroup
          value={view}
          exclusive
          onChange={(_, newView) => newView && setView(newView)}
          size="small"
        >
          <ToggleButton value="bars">
            Valori
          </ToggleButton>
          <ToggleButton value="change">
            Schimbare
          </ToggleButton>
        </ToggleButtonGroup>
      </Box>

      <ResponsiveContainer width="100%" height={300}>
        {view === 'bars' ? (
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#EBEBEB" />
            <XAxis 
              dataKey="label" 
              tick={{ fill: '#182359', fontSize: 12 }}
            />
            <YAxis 
              tick={{ fill: '#182359', fontSize: 12 }}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: 'white',
                border: '1px solid #DBE5FF',
                borderRadius: 8,
                padding: 12
              }}
            />
            <Legend />
            <Bar 
              dataKey="previous" 
              fill="#6EA1C7" 
              name={previousLabel}
              radius={[4, 4, 0, 0]}
            />
            <Bar 
              dataKey="current" 
              fill="#005D8F" 
              name={currentLabel}
              radius={[4, 4, 0, 0]}
            />
          </BarChart>
        ) : (
          <BarChart data={changeData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#EBEBEB" />
            <XAxis 
              dataKey="label" 
              tick={{ fill: '#182359', fontSize: 12 }}
            />
            <YAxis 
              tick={{ fill: '#182359', fontSize: 12 }}
              label={{ 
                value: 'Schimbare (%)', 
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
              formatter={(value: any) => [`${value}%`, 'Schimbare']}
            />
            <Bar 
              dataKey="change" 
              fill="#F58536"
              radius={[4, 4, 0, 0]}
              name="Schimbare %"
            />
          </BarChart>
        )}
      </ResponsiveContainer>
    </Paper>
  );
}
