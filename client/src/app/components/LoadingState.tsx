import { Box, CircularProgress, Typography } from '@mui/material';

interface LoadingStateProps {
  message?: string;
}

export function LoadingState({ message = 'Se încarcă...' }: LoadingStateProps) {
  return (
    <Box 
      className="flex flex-col items-center justify-center"
      sx={{ py: 8, px: 2 }}
    >
      <CircularProgress size={48} />
      <Typography 
        variant="body1" 
        color="text.secondary" 
        sx={{ mt: 3 }}
      >
        {message}
      </Typography>
    </Box>
  );
}
