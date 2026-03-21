import { Box, Typography, Button } from '@mui/material';
import { 
  SearchOff, 
  EventBusy, 
  FolderOff, 
  SportsBaseball 
} from '@mui/icons-material';

interface EmptyStateProps {
  title: string;
  message?: string;
  actionLabel?: string;
  onAction?: () => void;
  icon?: 'search' | 'booking' | 'folder' | 'court';
}

export function EmptyState({ 
  title, 
  message, 
  actionLabel, 
  onAction,
  icon = 'folder' 
}: EmptyStateProps) {
  const icons = {
    search: SearchOff,
    booking: EventBusy,
    folder: FolderOff,
    court: SportsBaseball,
  };

  const Icon = icons[icon];

  return (
    <Box 
      className="flex flex-col items-center justify-center text-center"
      sx={{ py: 8, px: 3 }}
    >
      <Icon sx={{ fontSize: 80, color: 'text.disabled', mb: 3 }} />
      
      <Typography variant="h6" sx={{ fontWeight: 600, mb: 1 }}>
        {title}
      </Typography>
      
      {message && (
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3, maxWidth: 400 }}>
          {message}
        </Typography>
      )}
      
      {actionLabel && onAction && (
        <Button 
          variant="contained" 
          color="primary"
          onClick={onAction}
          sx={{ mt: 1 }}
        >
          {actionLabel}
        </Button>
      )}
    </Box>
  );
}
