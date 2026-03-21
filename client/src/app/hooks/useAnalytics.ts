import { useQuery } from '@tanstack/react-query';

interface AnalyticsData {
  peakHours: { hour: number; count: number }[];
  heatMapData: { hour: number; day: string; count: number }[];
  trends: {
    label: string;
    current: number;
    previous: number;
    change: number;
  }[];
  predictions: {
    date: string;
    predicted: number;
    confidence: number;
  }[];
}

// Mock analytics data generator
const generateAnalyticsData = (): AnalyticsData => {
  const days = ['Luni', 'Marți', 'Miercuri', 'Joi', 'Vineri', 'Sâmbătă', 'Duminică'];
  const hours = Array.from({ length: 14 }, (_, i) => i + 8);
  
  // Generate heat map data
  const heatMapData = days.flatMap(day => 
    hours.map(hour => ({
      day,
      hour,
      count: Math.floor(Math.random() * 20) + (
        // Weekend and evening hours are more popular
        (day === 'Sâmbătă' || day === 'Duminică' ? 10 : 0) +
        (hour >= 18 && hour <= 21 ? 15 : 0)
      )
    }))
  );

  // Peak hours aggregated
  const peakHours = hours.map(hour => ({
    hour,
    count: heatMapData
      .filter(d => d.hour === hour)
      .reduce((sum, d) => sum + d.count, 0)
  })).sort((a, b) => b.count - a.count);

  // Trends comparison
  const trends = [
    {
      label: 'Rezervări',
      current: 145,
      previous: 132,
      change: ((145 - 132) / 132 * 100)
    },
    {
      label: 'Venituri',
      current: 12500,
      previous: 11200,
      change: ((12500 - 11200) / 11200 * 100)
    },
    {
      label: 'Utilizatori Noi',
      current: 23,
      previous: 18,
      change: ((23 - 18) / 18 * 100)
    },
    {
      label: 'Rata Ocupare',
      current: 78,
      previous: 72,
      change: ((78 - 72) / 72 * 100)
    }
  ];

  // Predictions for next 7 days
  const predictions = Array.from({ length: 7 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() + i + 1);
    const baseValue = 15 + Math.random() * 10;
    
    return {
      date: date.toISOString().split('T')[0],
      predicted: Math.round(baseValue + (date.getDay() === 0 || date.getDay() === 6 ? 5 : 0)),
      confidence: 0.75 + Math.random() * 0.2
    };
  });

  return {
    peakHours,
    heatMapData,
    trends,
    predictions
  };
};

export function useAnalytics(clubId?: string) {
  return useQuery({
    queryKey: ['analytics', clubId],
    queryFn: async () => {
      await new Promise(resolve => setTimeout(resolve, 500));
      return generateAnalyticsData();
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

export function usePeakHours(clubId?: string) {
  const { data } = useAnalytics(clubId);
  return data?.peakHours || [];
}

export function useHeatMapData(clubId?: string) {
  const { data } = useAnalytics(clubId);
  return data?.heatMapData || [];
}

export function useTrends(clubId?: string) {
  const { data } = useAnalytics(clubId);
  return data?.trends || [];
}

export function usePredictions(clubId?: string) {
  const { data } = useAnalytics(clubId);
  return data?.predictions || [];
}
