import { Component, type ErrorInfo, type ReactNode } from 'react';
import { Box, Button, Container, Typography, Paper } from '@mui/material';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Error caught by boundary:', error, errorInfo);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: undefined });
    window.location.href = '/';
  };

  render() {
    if (this.state.hasError) {
      return (
        <Container maxWidth="md" sx={{ py: 8 }}>
          <Paper 
            sx={{ 
              p: 6, 
              textAlign: 'center',
              border: '1px solid',
              borderColor: 'error.main',
              bgcolor: 'error.lighter'
            }}
          >
            <ErrorOutlineIcon 
              sx={{ fontSize: 80, color: 'error.main', mb: 3 }} 
            />
            <Typography variant="h4" gutterBottom sx={{ fontWeight: 600 }}>
              Oops! Ceva nu a mers bine
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
              Ne pare rău, dar aplicația a întâmpinat o eroare neașteptată.
            </Typography>
            
            {this.state.error && (
              <Box 
                sx={{ 
                  bgcolor: 'grey.100', 
                  p: 2, 
                  borderRadius: 1, 
                  mb: 4,
                  textAlign: 'left',
                  fontFamily: 'monospace',
                  fontSize: '0.875rem',
                  overflow: 'auto'
                }}
              >
                <Typography variant="caption" color="error">
                  {this.state.error.message}
                </Typography>
              </Box>
            )}

            <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center' }}>
              <Button 
                variant="contained" 
                onClick={this.handleReset}
                size="large"
              >
                Înapoi la pagina principală
              </Button>
              <Button 
                variant="outlined" 
                onClick={() => window.location.reload()}
                size="large"
              >
                Reîncarcă pagina
              </Button>
            </Box>
          </Paper>
        </Container>
      );
    }

    return this.props.children;
  }
}
