import { createTheme } from '@mui/material/styles';

export const theme = createTheme({
  palette: {
    primary: {
      main: '#005D8F',
      light: '#6EA1C7',
      dark: '#182359',
    },
    secondary: {
      main: '#F58536',
    },
    background: {
      default: '#EBEBEB',
      paper: '#FFFFFF',
    },
    info: {
      main: '#DBE5FF',
    },
    grey: {
      100: '#DBE5FF',
      200: '#EBEBEB',
      500: '#6EA1C7',
      900: '#182359',
    },
  },
  typography: {
    fontFamily: 'Inter, sans-serif',
    h1: {
      fontFamily: 'Inter, sans-serif',
    },
    h2: {
      fontFamily: 'Inter, sans-serif',
    },
    h3: {
      fontFamily: 'Inter, sans-serif',
    },
    h4: {
      fontFamily: 'Inter, sans-serif',
    },
    h5: {
      fontFamily: 'Inter, sans-serif',
    },
    h6: {
      fontFamily: 'Inter, sans-serif',
    },
    button: {
      textTransform: 'none',
    },
  },
  shape: {
    borderRadius: 8,
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          padding: '10px 24px',
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)',
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 6,
        },
      },
    },
  },
});
