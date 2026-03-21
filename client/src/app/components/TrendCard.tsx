import { Card, CardContent, Typography, Box } from '@mui/material';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import TrendingDownIcon from '@mui/icons-material/TrendingDown';
import { motion } from 'motion/react';

interface TrendCardProps {
  label: string;
  current: number;
  previous: number;
  change: number;
  format?: 'number' | 'currency' | 'percent';
  icon?: React.ReactNode;
}

export function TrendCard({
  label,
  current,
  previous,
  change,
  format = 'number',
  icon
}: TrendCardProps) {
  const isPositive = change >= 0;
  
  const formatValue = (value: number) => {
    if (format === 'currency') return `${value.toFixed(0)} RON`;
    if (format === 'percent') return `${value.toFixed(1)}%`;
    return value.toFixed(0);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      whileHover={{ scale: 1.02 }}
    >
      <Card 
        sx={{ 
          height: '100%',
          position: 'relative',
          overflow: 'visible',
          '&:hover': {
            boxShadow: 3
          }
        }}
      >
        <CardContent>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <Box>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                {label}
              </Typography>
              <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
                {formatValue(current)}
              </Typography>
              
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                {isPositive ? (
                  <TrendingUpIcon 
                    sx={{ fontSize: 18, color: 'success.main' }} 
                  />
                ) : (
                  <TrendingDownIcon 
                    sx={{ fontSize: 18, color: 'error.main' }} 
                  />
                )}
                <Typography
                  variant="body2"
                  sx={{
                    color: isPositive ? 'success.main' : 'error.main',
                    fontWeight: 600
                  }}
                >
                  {isPositive ? '+' : ''}{change.toFixed(1)}%
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  vs precedent
                </Typography>
              </Box>
            </Box>

            {icon && (
              <Box
                sx={{
                  bgcolor: 'primary.main',
                  color: 'white',
                  p: 1.5,
                  borderRadius: 2,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                {icon}
              </Box>
            )}
          </Box>

          {/* Previous period value */}
          <Typography variant="caption" color="text.secondary" sx={{ mt: 2, display: 'block' }}>
            Perioada anterioară: {formatValue(previous)}
          </Typography>
        </CardContent>
      </Card>
    </motion.div>
  );
}
