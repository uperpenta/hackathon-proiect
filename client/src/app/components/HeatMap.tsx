import { Box, Typography, Paper, Tooltip } from '@mui/material';
import { useMemo } from 'react';

interface HeatMapProps {
  data: { hour: number; day: string; count: number }[];
  title?: string;
}

const DAYS = ['Luni', 'Marți', 'Miercuri', 'Joi', 'Vineri', 'Sâmbătă', 'Duminică'];
const HOURS = Array.from({ length: 14 }, (_, i) => i + 8); // 8 AM to 10 PM

export function HeatMap({ data, title = 'Popularitate Intervale Orare' }: HeatMapProps) {
  const maxCount = useMemo(() => {
    return Math.max(...data.map(d => d.count), 1);
  }, [data]);

  const getIntensity = (count: number) => {
    const intensity = count / maxCount;
    if (intensity === 0) return '#EBEBEB';
    if (intensity < 0.25) return '#DBE5FF';
    if (intensity < 0.5) return '#6EA1C7';
    if (intensity < 0.75) return '#005D8F';
    return '#182359';
  };

  const getCellData = (day: string, hour: number) => {
    return data.find(d => d.day === day && d.hour === hour);
  };

  return (
    <Paper sx={{ p: 3 }}>
      <Typography variant="h6" gutterBottom sx={{ fontWeight: 600, mb: 3 }}>
        {title}
      </Typography>

      <Box sx={{ overflowX: 'auto' }}>
        <Box sx={{ minWidth: 600 }}>
          {/* Header - Hours */}
          <Box sx={{ display: 'flex', mb: 1 }}>
            <Box sx={{ width: 80 }} /> {/* Empty corner */}
            {HOURS.map(hour => (
              <Box
                key={hour}
                sx={{
                  flex: 1,
                  textAlign: 'center',
                  fontSize: '0.75rem',
                  color: 'text.secondary',
                  px: 0.5
                }}
              >
                {hour}:00
              </Box>
            ))}
          </Box>

          {/* Rows - Days */}
          {DAYS.map(day => (
            <Box key={day} sx={{ display: 'flex', mb: 0.5 }}>
              <Box
                sx={{
                  width: 80,
                  display: 'flex',
                  alignItems: 'center',
                  fontSize: '0.875rem',
                  fontWeight: 500,
                  pr: 1
                }}
              >
                {day}
              </Box>
              {HOURS.map(hour => {
                const cellData = getCellData(day, hour);
                const count = cellData?.count || 0;
                
                return (
                  <Tooltip
                    key={`${day}-${hour}`}
                    title={`${day} ${hour}:00 - ${count} rezervări`}
                    arrow
                  >
                    <Box
                      sx={{
                        flex: 1,
                        aspectRatio: '1',
                        bgcolor: getIntensity(count),
                        borderRadius: 0.5,
                        mx: 0.25,
                        cursor: 'pointer',
                        transition: 'all 0.2s',
                        '&:hover': {
                          transform: 'scale(1.1)',
                          boxShadow: 1
                        }
                      }}
                    />
                  </Tooltip>
                );
              })}
            </Box>
          ))}

          {/* Legend */}
          <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3, gap: 1, alignItems: 'center' }}>
            <Typography variant="caption" color="text.secondary">
              Mai puțin
            </Typography>
            {[0, 0.25, 0.5, 0.75, 1].map((intensity, idx) => (
              <Box
                key={idx}
                sx={{
                  width: 20,
                  height: 20,
                  bgcolor: getIntensity(intensity * maxCount),
                  borderRadius: 0.5
                }}
              />
            ))}
            <Typography variant="caption" color="text.secondary">
              Mai mult
            </Typography>
          </Box>
        </Box>
      </Box>
    </Paper>
  );
}
