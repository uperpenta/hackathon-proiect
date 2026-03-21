import { Box, Typography, ButtonGroup, Button } from '@mui/material';
import { AccessTime } from '@mui/icons-material';

interface DurationSelectorProps {
  value: number; // in minutes
  onChange: (duration: number) => void;
  options?: number[]; // available durations in minutes
  pricePerHour?: number;
}

const DEFAULT_OPTIONS = [30, 60, 90, 120, 150, 180]; // minutes

export function DurationSelector({ 
  value, 
  onChange, 
  options = DEFAULT_OPTIONS,
  pricePerHour 
}: DurationSelectorProps) {
  const calculatePrice = (minutes: number) => {
    if (!pricePerHour) return null;
    return (pricePerHour * minutes) / 60;
  };

  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    
    if (hours === 0) return `${mins} min`;
    if (mins === 0) return `${hours}h`;
    return `${hours}h ${mins}min`;
  };

  return (
    <Box>
      <Box className="flex items-center gap-2 mb-3">
        <AccessTime sx={{ fontSize: 20, color: 'text.secondary' }} />
        <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
          Durata rezervării
        </Typography>
      </Box>

      <ButtonGroup 
        orientation="vertical" 
        fullWidth
        sx={{ 
          '& .MuiButton-root': {
            justifyContent: 'space-between',
            textTransform: 'none',
            py: 1.5,
            px: 2,
          }
        }}
      >
        {options.map((duration) => {
          const isSelected = value === duration;
          const price = calculatePrice(duration);
          
          return (
            <Button
              key={duration}
              variant={isSelected ? 'contained' : 'outlined'}
              color={isSelected ? 'primary' : 'inherit'}
              onClick={() => onChange(duration)}
              sx={{
                borderColor: isSelected ? 'primary.main' : 'divider',
                bgcolor: isSelected ? 'primary.main' : 'background.paper',
                '&:hover': {
                  borderColor: 'primary.main',
                  bgcolor: isSelected ? 'primary.dark' : 'action.hover',
                },
              }}
            >
              <Typography 
                variant="body1" 
                sx={{ 
                  fontWeight: isSelected ? 600 : 500,
                  color: isSelected ? 'primary.contrastText' : 'text.primary'
                }}
              >
                {formatDuration(duration)}
              </Typography>
              
              {price !== null && (
                <Typography 
                  variant="body2" 
                  sx={{ 
                    fontWeight: 600,
                    color: isSelected ? 'primary.contrastText' : 'primary.main'
                  }}
                >
                  {price.toFixed(0)} RON
                </Typography>
              )}
            </Button>
          );
        })}
      </ButtonGroup>

      {pricePerHour && (
        <Typography 
          variant="caption" 
          color="text.secondary" 
          sx={{ mt: 2, display: 'block', textAlign: 'center' }}
        >
          Preț: {pricePerHour} RON/oră
        </Typography>
      )}
    </Box>
  );
}
