import React from 'react';
import { Container, Typography, Grid, Box, Paper } from '@mui/material';
import { 
  CalendarMonth, 
  AttachMoney, 
  CheckCircle, 
  Pending,
  TrendingUp,
  People,
  Store
} from '@mui/icons-material';
import { SummaryCard } from '../components/SummaryCard';
import { LoadingState } from '../components/LoadingState';
import { PageHeader } from '../components/PageHeader';
import { useAdminStats } from '../hooks/useAdminStats';

export const AdminDashboard: React.FC = () => {
  const { data: stats, isLoading, error } = useAdminStats();

  if (isLoading) {
    return <LoadingState message="Se încarcă statisticile..." />;
  }

  if (error) {
    return (
      <Container maxWidth="lg">
        <Typography color="error">Eroare la încărcarea datelor</Typography>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <PageHeader 
        title="Dashboard Admin" 
        subtitle="Privire de ansamblu asupra activității platformei"
      />

      {/* Summary Statistics */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <SummaryCard
            title="Total Rezervări"
            value={stats?.totalBookings || 0}
            icon={CalendarMonth}
            color="primary"
            trend={{
              value: 12,
              direction: 'up'
            }}
            subtitle="față de luna trecută"
          />
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <SummaryCard
            title="Venituri Totale"
            value={`${stats?.totalRevenue || 0} RON`}
            icon={AttachMoney}
            color="success"
            trend={{
              value: 8,
              direction: 'up'
            }}
            subtitle="din această lună"
          />
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <SummaryCard
            title="Rezervări Active"
            value={stats?.activeBookings || 0}
            icon={Pending}
            color="info"
            subtitle="în așteptare"
          />
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <SummaryCard
            title="Rezervări Completate"
            value={stats?.completedBookings || 0}
            icon={CheckCircle}
            color="success"
            subtitle="finalizate cu succes"
          />
        </Grid>
      </Grid>

      {/* Additional Metrics */}
      <Grid container spacing={3}>
        <Grid item xs={12} md={4}>
          <SummaryCard
            title="Cluburi Active"
            value={stats?.totalClubs || 0}
            icon={Store}
            color="primary"
            subtitle="pe platformă"
          />
        </Grid>

        <Grid item xs={12} md={4}>
          <SummaryCard
            title="Utilizatori Înregistrați"
            value={stats?.totalUsers || 0}
            icon={People}
            color="info"
            trend={{
              value: 15,
              direction: 'up'
            }}
            subtitle="față de luna trecută"
          />
        </Grid>

        <Grid item xs={12} md={4}>
          <SummaryCard
            title="Rata Ocupare"
            value={`${stats?.occupancyRate || 0}%`}
            icon={TrendingUp}
            color="warning"
            trend={{
              value: 5,
              direction: 'up'
            }}
            subtitle="medie săptămânală"
          />
        </Grid>
      </Grid>

      {/* Recent Activity */}
      <Box sx={{ mt: 4 }}>
        <Typography variant="h5" sx={{ mb: 3, fontWeight: 600 }}>
          Activitate Recentă
        </Typography>
        <Paper sx={{ p: 3, border: '1px solid', borderColor: 'divider' }}>
          <Typography color="text.secondary">
            Vizualizează activitatea detaliată în secțiunile Rezervări și Venituri
          </Typography>
        </Paper>
      </Box>
    </Container>
  );
};