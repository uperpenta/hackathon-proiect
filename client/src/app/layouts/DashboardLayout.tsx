import React from 'react';
import { Outlet } from 'react-router';
import { Box } from '@mui/material';
import { AppTopbar } from '../components';

export const DashboardLayout: React.FC = () => {
  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <AppTopbar />
      <Box component="main" sx={{ flexGrow: 1, p: { xs: 2, md: 3 } }}>
        <Outlet />
      </Box>
    </Box>
  );
};
