import { Card, CardContent, Typography, Chip, Box, Button } from '@mui/material';
import { SportsTennis, CheckCircle, Schedule } from '@mui/icons-material';
import { useNavigate } from 'react-router';
import type { Court } from '../types';

interface CourtCardProps {
  court: Court;
  showBookButton?: boolean;
  availability?: 'available' | 'busy' | 'unavailable';
}

export function CourtCard({ court, showBookButton = true, availability = 'available' }: CourtCardProps) {
  const navigate = useNavigate();

  const availabilityConfig = {
    available: { label: 'Disponibil', color: 'success' as const, icon: <CheckCircle /> },
    busy: { label: 'Ocupat parțial', color: 'warning' as const, icon: <Schedule /> },
    unavailable: { label: 'Indisponibil', color: 'error' as const, icon: <Schedule /> },
  };

  const config = availabilityConfig[availability];

  return (
    <Card 
      sx={{ 
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        border: '1px solid',
        borderColor: 'divider',
        transition: 'border-color 0.2s, box-shadow 0.2s',
        '&:hover': {
          borderColor: 'primary.main',
          boxShadow: 2,
        }
      }}
    >
      <CardContent sx={{ flexGrow: 1 }}>
        <Box className="flex items-start justify-between mb-3">
          <Box className="flex items-center gap-2">
            <SportsTennis color="primary" />
            <Typography variant="h6" component="h3" sx={{ fontWeight: 600 }}>
              {court.name}
            </Typography>
          </Box>
          <Chip 
            icon={config.icon}
            label={config.label} 
            color={config.color}
            size="small"
          />
        </Box>

        <Box className="flex flex-col gap-1 mb-3">
          <Box className="flex justify-between">
            <Typography variant="body2" color="text.secondary">
              Tip:
            </Typography>
            <Typography variant="body2" sx={{ fontWeight: 500 }}>
              {court.type === 'indoor' ? 'Interior' : 'Exterior'}
            </Typography>
          </Box>
          <Box className="flex justify-between">
            <Typography variant="body2" color="text.secondary">
              Suprafață:
            </Typography>
            <Typography variant="body2" sx={{ fontWeight: 500 }}>
              {court.surface === 'glass' ? 'Sticlă' : 
               court.surface === 'synthetic' ? 'Sintetic' : 'Gazon'}
            </Typography>
          </Box>
          {court.pricePerHour && (
            <Box className="flex justify-between">
              <Typography variant="body2" color="text.secondary">
                Preț:
              </Typography>
              <Typography variant="body2" color="primary.main" sx={{ fontWeight: 600 }}>
                {court.pricePerHour} RON/oră
              </Typography>
            </Box>
          )}
        </Box>

        {court.features && court.features.length > 0 && (
          <Box className="flex flex-wrap gap-1">
            {court.features.map((feature) => (
              <Chip 
                key={feature} 
                label={feature} 
                size="small"
                variant="outlined"
                sx={{ fontSize: '0.7rem' }}
              />
            ))}
          </Box>
        )}
      </CardContent>

      {showBookButton && availability !== 'unavailable' && (
        <Box sx={{ p: 2, pt: 0 }}>
          <Button 
            fullWidth 
            variant="contained"
            color="secondary"
            onClick={() => navigate(`/booking/${court.id}`)}
          >
            Rezervă
          </Button>
        </Box>
      )}
    </Card>
  );
}
