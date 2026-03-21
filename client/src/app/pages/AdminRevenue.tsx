import React, { useState } from 'react';
import { Container, Typography, Paper, Box, Grid, TextField, Button } from '@mui/material';
import { 
  AttachMoney, 
  TrendingUp,
  CalendarMonth,
  Download,
  PictureAsPdf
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
    dateRange.startDate && dateRange.endDate ? dateRange : undefined
  );

  if (isLoading) {
    return <LoadingState message="Se încarcă raportul de venituri..." />;
  }

  // Calculate summary metrics
  const totalRevenue = revenueData?.reduce((sum, item) => sum + (item.revenue || 0), 0) || 0;
  const totalBookings = revenueData?.reduce((sum, item) => sum + (item.bookings || 0), 0) || 0;
  const averageRevenue = totalBookings > 0 ? totalRevenue / totalBookings : 0;

  const handleExportCSV = () => {
    if (!revenueData || revenueData.length === 0) {
      toast.error('Nu există date de exportat');
      return;
    }

    const exportData = revenueData.map(item => ({
      Data: item.date,
      'Rezervări': item.bookings,
      'Venituri (RON)': item.revenue,
    }));

    exportToCSV(exportData, 'raport-venituri');
    toast.success('Raportul a fost exportat în format CSV');
  };

  const handleExportPDF = async () => {
    const summaryData = {
      totalRevenue,
      totalBookings,
      occupancyRate: 78, // Mock data
    };

    await exportRevenueToPDF(summaryData, 'QuickCourt Platform');
    toast.success('Raportul PDF este pregătit pentru printare');
  };

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 4 }}>
        <PageHeader 
          title="Raport Venituri" 
          subtitle="Analizează performanța financiară a platformei"
        />
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button
            variant="outlined"
            startIcon={<Download />}
            onClick={handleExportCSV}
          >
            Export CSV
          </Button>
          <Button
            variant="outlined"
            startIcon={<PictureAsPdf />}
            onClick={handleExportPDF}
          >
            Export PDF
          </Button>
        </Box>
      </Box>

      {/* Date Range Filter */}
      <Paper sx={{ p: 3, mb: 3, border: '1px solid', borderColor: 'divider' }}>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={6}>
            <TextField
              type="date"
              label="Data început"
              fullWidth
              InputLabelProps={{ shrink: true }}
              value={dateRange.startDate}
              onChange={(e) => setDateRange({ ...dateRange, startDate: e.target.value })}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              type="date"
              label="Data sfârșit"
              fullWidth
              InputLabelProps={{ shrink: true }}
              value={dateRange.endDate}
              onChange={(e) => setDateRange({ ...dateRange, endDate: e.target.value })}
            />
          </Grid>
        </Grid>
      </Paper>

      {/* Summary Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} md={4}>
          <SummaryCard
            title="Venituri Totale"
            value={`${totalRevenue.toFixed(2)} RON`}
            icon={AttachMoney}
            color="success"
            trend={{
              value: 12,
              direction: 'up'
            }}
            subtitle="în perioada selectată"
          />
        </Grid>
        <Grid item xs={12} md={4}>
          <SummaryCard
            title="Total Rezervări"
            value={totalBookings}
            icon={CalendarMonth}
            color="primary"
            subtitle="procesate"
          />
        </Grid>
        <Grid item xs={12} md={4}>
          <SummaryCard
            title="Venit Mediu / Rezervare"
            value={`${averageRevenue.toFixed(2)} RON`}
            icon={TrendingUp}
            color="info"
            subtitle="medie calculată"
          />
        </Grid>
      </Grid>

      {/* Revenue Chart */}
      <Paper sx={{ p: 3, mb: 3, border: '1px solid', borderColor: 'divider' }}>
        <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
          Evoluția Veniturilor
        </Typography>
        <Box sx={{ width: '100%', height: 400, mt: 2 }}>
          <ResponsiveContainer>
            <LineChart data={revenueData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#EBEBEB" />
              <XAxis 
                dataKey="date" 
                stroke="#182359"
                style={{ fontSize: '12px' }}
              />
              <YAxis 
                stroke="#182359"
                style={{ fontSize: '12px' }}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'white',
                  border: '1px solid #EBEBEB',
                  borderRadius: '8px'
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

      {/* Bookings Chart */}
      <Paper sx={{ p: 3, border: '1px solid', borderColor: 'divider' }}>
        <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
          Număr Rezervări pe Zile
        </Typography>
        <Box sx={{ width: '100%', height: 400, mt: 2 }}>
          <ResponsiveContainer>
            <BarChart data={revenueData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#EBEBEB" />
              <XAxis 
                dataKey="date" 
                stroke="#182359"
                style={{ fontSize: '12px' }}
              />
              <YAxis 
                stroke="#182359"
                style={{ fontSize: '12px' }}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'white',
                  border: '1px solid #EBEBEB',
                  borderRadius: '8px'
                }}
              />
              <Legend />
              <Bar 
                dataKey="bookings" 
                fill="#F58536" 
                name="Rezervări"
                radius={[8, 8, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </Box>
      </Paper>
    </Container>
  );
};