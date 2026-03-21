import { Chip } from '@mui/material';
import { 
  CheckCircle, 
  Schedule, 
  Cancel, 
  HourglassEmpty,
  Done 
} from '@mui/icons-material';
import type { BookingStatus } from '../types';

interface StatusChipProps {
  status: BookingStatus;
  size?: 'small' | 'medium';
}

export function StatusChip({ status, size = 'small' }: StatusChipProps) {
  const statusConfig: Record<BookingStatus, { 
    label: string; 
    color: 'default' | 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning';
    icon: React.ReactElement;
  }> = {
    pending: {
      label: 'În așteptare',
      color: 'warning',
      icon: <HourglassEmpty />,
    },
    confirmed: {
      label: 'Confirmată',
      color: 'success',
      icon: <CheckCircle />,
    },
    cancelled: {
      label: 'Anulată',
      color: 'error',
      icon: <Cancel />,
    },
    completed: {
      label: 'Finalizată',
      color: 'info',
      icon: <Done />,
    },
    'no-show': {
      label: 'Lipsă',
      color: 'default',
      icon: <Schedule />,
    },
  };

  const config = statusConfig[status];

  return (
    <Chip 
      icon={config.icon}
      label={config.label}
      color={config.color}
      size={size}
      sx={{ fontWeight: 500 }}
    />
  );
}
