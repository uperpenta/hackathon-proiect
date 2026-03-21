import { Box, Typography, Chip, Grid } from '@mui/material';
import { CheckCircle } from '@mui/icons-material';
import { format, addMinutes, isBefore, isAfter, parse } from 'date-fns';
import { ro } from 'date-fns/locale';

export interface TimeSlot {
  time: string; // "08:00"
  available: boolean;
  price?: number;
}

interface TimeSlotPickerProps {
  slots: TimeSlot[];
  selectedTime: string | null;
  onSelectTime: (time: string) => void;
  duration: number; // in minutes
}

export function TimeSlotPicker({ 
  slots, 
  selectedTime, 
  onSelectTime,
  duration 
}: TimeSlotPickerProps) {
  const isSlotAvailableForDuration = (slot: TimeSlot): boolean => {
    if (!slot.available) return false;

    // Check if all subsequent slots for the duration are available
    const slotTime = parse(slot.time, 'HH:mm', new Date());
    const requiredSlots = duration / 30; // assuming 30-min intervals
    
    let currentTime = slotTime;
    for (let i = 0; i < requiredSlots; i++) {
      const timeStr = format(currentTime, 'HH:mm');
      const foundSlot = slots.find(s => s.time === timeStr);
      
      if (!foundSlot || !foundSlot.available) {
        return false;
      }
      
      currentTime = addMinutes(currentTime, 30);
    }
    
    return true;
  };

  const handleSlotClick = (slot: TimeSlot) => {
    if (!isSlotAvailableForDuration(slot)) return;
    onSelectTime(slot.time);
  };

  return (
    <Box>
      <Typography variant="subtitle2" sx={{ mb: 2, fontWeight: 600 }}>
        Selectează ora de start
      </Typography>
      
      <Grid container spacing={1.5}>
        {slots.map((slot) => {
          const isAvailable = isSlotAvailableForDuration(slot);
          const isSelected = selectedTime === slot.time;
          
          return (
            <Grid item xs={6} sm={4} md={3} key={slot.time}>
              <Chip
                label={slot.time}
                onClick={() => handleSlotClick(slot)}
                icon={isSelected ? <CheckCircle /> : undefined}
                color={isSelected ? 'primary' : 'default'}
                variant={isSelected ? 'filled' : 'outlined'}
                disabled={!isAvailable}
                sx={{
                  width: '100%',
                  height: 48,
                  fontSize: '0.95rem',
                  fontWeight: 500,
                  cursor: isAvailable ? 'pointer' : 'not-allowed',
                  bgcolor: isSelected 
                    ? 'primary.main' 
                    : isAvailable 
                      ? 'background.paper' 
                      : 'action.disabledBackground',
                  borderColor: isSelected 
                    ? 'primary.main'
                    : isAvailable 
                      ? 'divider'
                      : 'transparent',
                  color: isSelected 
                    ? 'primary.contrastText'
                    : isAvailable 
                      ? 'text.primary'
                      : 'text.disabled',
                  '&:hover': isAvailable ? {
                    bgcolor: isSelected ? 'primary.dark' : 'action.hover',
                    borderColor: 'primary.main',
                  } : {},
                  transition: 'all 0.2s',
                }}
              />
            </Grid>
          );
        })}
      </Grid>

      {selectedTime && (
        <Box 
          sx={{ 
            mt: 3, 
            p: 2, 
            bgcolor: 'rgba(0, 93, 143, 0.05)', 
            borderRadius: 1,
            border: '1px solid',
            borderColor: 'primary.main'
          }}
        >
          <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
            Intervalul selectat:
          </Typography>
          <Typography variant="body1" sx={{ fontWeight: 600 }}>
            {selectedTime} - {format(addMinutes(parse(selectedTime, 'HH:mm', new Date()), duration), 'HH:mm')}
          </Typography>
        </Box>
      )}

      <Box className="flex items-center gap-4 mt-3">
        <Box className="flex items-center gap-1">
          <Box 
            sx={{ 
              width: 12, 
              height: 12, 
              bgcolor: 'background.paper', 
              border: '1px solid',
              borderColor: 'divider',
              borderRadius: 0.5 
            }} 
          />
          <Typography variant="caption" color="text.secondary">
            Disponibil
          </Typography>
        </Box>
        <Box className="flex items-center gap-1">
          <Box 
            sx={{ 
              width: 12, 
              height: 12, 
              bgcolor: 'action.disabledBackground', 
              borderRadius: 0.5 
            }} 
          />
          <Typography variant="caption" color="text.secondary">
            Ocupat
          </Typography>
        </Box>
      </Box>
    </Box>
  );
}
