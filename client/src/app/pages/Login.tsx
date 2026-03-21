import React, { useState } from 'react';
import { Box, Container, Paper, Typography, Button } from '@mui/material';
import GoogleIcon from '@mui/icons-material/Google';
import { useNavigate } from 'react-router';
import { useAuth } from '../context/AuthContext';
import { GoogleAccountPicker } from '../components/GoogleAccountPicker';
import { MockGoogleAccount } from '../api/auth';

export const Login: React.FC = () => {
  const [pickerOpen, setPickerOpen] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleGoogleClick = () => {
    setPickerOpen(true);
  };

  const handleSelectAccount = async (account: MockGoogleAccount) => {
    await login(account);
    setPickerOpen(false);
    navigate('/');
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: 'background.default',
      }}
    >
      <Container maxWidth="sm">
        <Paper
          elevation={3}
          sx={{
            p: 6,
            textAlign: 'center',
            borderRadius: 3,
          }}
        >
          <Typography
            variant="h3"
            gutterBottom
            sx={{
              fontFamily: 'Sancreek, cursive',
              color: 'primary.dark',
              mb: 2,
            }}
          >
            QuickCourt
          </Typography>
          
          <Typography variant="h6" color="text.secondary" sx={{ mb: 4 }}>
            Rezervă terenuri de padel simplu și rapid
          </Typography>

          <Button
            variant="contained"
            size="large"
            startIcon={<GoogleIcon />}
            onClick={handleGoogleClick}
            sx={{
              bgcolor: 'white',
              color: 'text.primary',
              border: 1,
              borderColor: 'divider',
              py: 1.5,
              px: 4,
              '&:hover': {
                bgcolor: 'grey.100',
              },
            }}
          >
            Continuă cu Google
          </Button>

          <Typography variant="caption" display="block" sx={{ mt: 4, color: 'text.secondary' }}>
            Autentificarea este necesară pentru a face rezervări
          </Typography>
        </Paper>

        <GoogleAccountPicker
          open={pickerOpen}
          onClose={() => setPickerOpen(false)}
          onSelectAccount={handleSelectAccount}
        />
      </Container>
    </Box>
  );
};
