import { Card, CardContent, Typography, Box, Button, IconButton } from '@mui/material';
import { Cancel, CalendarMonth, Schedule, LocationOn, Payments } from '@mui/icons-material';
import { StatusChip } from './StatusChip';
import type { Booking } from '../types';
import { format } from 'date-fns';
import { ro } from 'date-fns/locale';

interface BookingCardProps {
  booking: Booking;
  onCancel?: (bookingId: string) => void;
  onViewDetails?: (bookingId: string) => void;
  showActions?: boolean;
  actions?: React.ReactNode; // Custom actions component
}

export function BookingCard({ 
  booking, 
  onCancel, 
  onViewDetails,
  showActions = true,
  actions
}: BookingCardProps) {
  const canCancel = booking.status === 'pending' || booking.status === 'confirmed';
  
  const formatTime = (date: Date) => {
    return format(date, 'HH:mm', { locale: ro });
  };

  const formatDate = (date: Date) => {
    return format(date, 'dd MMM yyyy', { locale: ro });
  };

  return (
    <Card 
      sx={{ 
        border: '1px solid',
        borderColor: 'divider',
        '&:hover': {
          borderColor: 'primary.main',
          boxShadow: 2,
        }
      }}
    >
      <CardContent>
        <Box className="flex items-start justify-between mb-3">
          <Typography variant="h6" sx={{ fontWeight: 600 }}>
            {booking.courtName}
          </Typography>
          <StatusChip status={booking.status} />
        </Box>

        <Box className="flex flex-col gap-2 mb-3">
          <Box className="flex items-center gap-2">
            <CalendarMonth sx={{ fontSize: 20, color: 'text.secondary' }} />
            <Typography variant="body2">
              {formatDate(booking.startTime)}
            </Typography>
          </Box>
          
          <Box className="flex items-center gap-2">
            <Schedule sx={{ fontSize: 20, color: 'text.secondary' }} />
            <Typography variant="body2">
              {formatTime(booking.startTime)} - {formatTime(booking.endTime)}
              <Typography component="span" variant="body2" color="text.secondary" sx={{ ml: 1 }}>
                ({booking.duration} min)
              </Typography>
            </Typography>
          </Box>

          <Box className="flex items-center gap-2">
            <LocationOn sx={{ fontSize: 20, color: 'text.secondary' }} />
            <Typography variant="body2" color="text.secondary">
              {booking.clubName}
            </Typography>
          </Box>

          <Box className="flex items-center gap-2">
            <Payments sx={{ fontSize: 20, color: 'text.secondary' }} />
            <Typography variant="body2" sx={{ fontWeight: 600, color: 'primary.main' }}>
              {booking.totalPrice} RON
            </Typography>
            {booking.paymentStatus === 'pending' && (
              <Typography variant="caption" color="warning.main">
                (Neplătit)
              </Typography>
            )}
            {booking.paymentStatus === 'paid' && (
              <Typography variant="caption" color="success.main">
                (Plătit)
              </Typography>
            )}
          </Box>
        </Box>

        {booking.groupCode && (
          <Box 
            sx={{ 
              p: 1.5, 
              bgcolor: 'rgba(219, 229, 255, 0.3)', 
              borderRadius: 1,
              mb: 2
            }}
          >
            <Typography variant="caption" color="text.secondary">
              Cod Grup:
            </Typography>
            <Typography variant="body2" sx={{ fontWeight: 600, fontFamily: 'monospace' }}>
              {booking.groupCode}
            </Typography>
          </Box>
        )}

        {showActions && (
          <Box className="flex gap-2 mt-3">
            {onViewDetails && (
              <Button 
                variant="outlined" 
                size="small"
                fullWidth
                onClick={() => onViewDetails(booking.id)}
              >
                Detalii
              </Button>
            )}
            {canCancel && onCancel && (
              <Button 
                variant="outlined" 
                color="error"
                size="small"
                startIcon={<Cancel />}
                onClick={() => onCancel(booking.id)}
              >
                Anulează
              </Button>
            )}
            {actions}
          </Box>
        )}
      </CardContent>
    </Card>
  );
}