import React, { useState } from 'react';
import { Container, Typography, Paper, Box, Grid, TextField, Button } from '@mui/material';
import {
  AttachMoney,
  TrendingUp,
  CalendarMonth,
  Download,
  PictureAsPdf,
} from '@mui/icons-material';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { PageHeader } from '../components/PageHeader';
import { LoadingState } from '../components/LoadingState';
import { SummaryCard } from '../components/SummaryCard';
import { useRevenue } from '../hooks/useAdminStats';
import { exportToCSV, exportRevenueToPDF } from '../utils/exportUtils';
import { toast } from 'sonner';

export const AdminRevenue: React.FC = () => {
  const [dateRange, setDateRange] = useState({
    startDate: '',
    endDate: '',
  });

  const { data: revenueData, isLoading } = useRevenue(
    dateRange.startDate && dateRange.endDate ? dateRange : undefined,
  );

  if (isLoading) {
    return <LoadingState message="Se incarca raportul de venituri..." />;
  }

  const totalRevenue = revenueData?.reduce((sum, item) => sum + (item.revenue || 0), 0) || 0;
  const totalBookings = revenueData?.reduce((sum, item) => sum + (item.bookings || 0), 0) || 0;
  const averageRevenue = totalBookings > 0 ? totalRevenue / totalBookings : 0;

  const handleExportCSV = () => {
    if (!revenueData || revenueData.length === 0) {
      toast.error('Nu exista date de exportat');
      return;
    }

    const exportData = revenueData.map((item) => ({
      Data: item.date,
      Rezervari: item.bookings,
      'Venituri (RON)': item.revenue,
    }));

    exportToCSV(exportData, 'raport-venituri');
    toast.success('Raportul a fost exportat in format CSV');
  };

  const handleExportPDF = async () => {
    await exportRevenueToPDF(
      {
        totalRevenue,
        totalBookings,
        occupancyRate: 78,
      },
      'QuickCourt Platform',
    );

    toast.success('Raportul PDF este pregatit pentru printare');
  };

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 4 }}>
        <PageHeader
          title="Raport Venituri"
          subtitle="Analizeaza performanta financiara a platformei"
        />
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button variant="outlined" startIcon={<Download />} onClick={handleExportCSV}>
            Export CSV
          </Button>
          <Button variant="outlined" startIcon={<PictureAsPdf />} onClick={handleExportPDF}>
            Export PDF
          </Button>
        </Box>
      </Box>

      <Paper sx={{ p: 3, mb: 3, border: '1px solid', borderColor: 'divider' }}>
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              type="date"
              label="Data inceput"
              fullWidth
              InputLabelProps={{ shrink: true }}
              value={dateRange.startDate}
              onChange={(event) => setDateRange({ ...dateRange, startDate: event.target.value })}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              type="date"
              label="Data sfarsit"
              fullWidth
              InputLabelProps={{ shrink: true }}
              value={dateRange.endDate}
              onChange={(event) => setDateRange({ ...dateRange, endDate: event.target.value })}
            />
          </Grid>
        </Grid>
      </Paper>

      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid size={{ xs: 12, md: 4 }}>
          <SummaryCard
            title="Venituri Totale"
            value={`${totalRevenue.toFixed(2)} RON`}
            icon={AttachMoney}
            color="success"
            trend={{ value: 12, direction: 'up' }}
            subtitle="in perioada selectata"
          />
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <SummaryCard
            title="Total Rezervari"
            value={totalBookings}
            icon={CalendarMonth}
            color="primary"
            subtitle="procesate"
          />
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <SummaryCard
            title="Venit Mediu / Rezervare"
            value={`${averageRevenue.toFixed(2)} RON`}
            icon={TrendingUp}
            color="info"
            subtitle="medie calculata"
          />
        </Grid>
      </Grid>

      <Paper sx={{ p: 3, mb: 3, border: '1px solid', borderColor: 'divider' }}>
        <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
          Evolutia veniturilor
        </Typography>
        <Box sx={{ width: '100%', height: 400, mt: 2 }}>
          <ResponsiveContainer>
            <LineChart data={revenueData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#EBEBEB" />
              <XAxis dataKey="date" stroke="#182359" style={{ fontSize: '12px' }} />
              <YAxis stroke="#182359" style={{ fontSize: '12px' }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'white',
                  border: '1px solid #EBEBEB',
                  borderRadius: '8px',
                }}
              />
              <Legend />
              <Line
                type="monotone"
                dataKey="revenue"
                stroke="#005D8F"
                strokeWidth={3}
                name="Venituri (RON)"
                dot={{ fill: '#005D8F', r: 4 }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </Box>
      </Paper>

      <Paper sx={{ p: 3, border: '1px solid', borderColor: 'divider' }}>
        <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
          Numar rezervari pe zile
        </Typography>
        <Box sx={{ width: '100%', height: 400, mt: 2 }}>
          <ResponsiveContainer>
            <BarChart data={revenueData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#EBEBEB" />
              <XAxis dataKey="date" stroke="#182359" style={{ fontSize: '12px' }} />
              <YAxis stroke="#182359" style={{ fontSize: '12px' }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'white',
                  border: '1px solid #EBEBEB',
                  borderRadius: '8px',
                }}
              />
              <Legend />
              <Bar dataKey="bookings" fill="#F58536" name="Rezervari" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Box>
      </Paper>
    </Container>
  );
};
