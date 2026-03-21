import React, { useState } from 'react';
import {
  Container,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Button,
  Box,
  TextField,
  MenuItem,
  Grid,
} from '@mui/material';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { updateBookingStatus } from '../api/bookings';
import { toast } from 'sonner';
import { PageHeader } from '../components/PageHeader';
import { LoadingState } from '../components/LoadingState';
import { EmptyState } from '../components/EmptyState';
import { StatusChip } from '../components/StatusChip';
import { useBookings } from '../hooks/useBookings';
import { CalendarMonth, Download } from '@mui/icons-material';
import { format } from 'date-fns';
import { ro } from 'date-fns/locale';
import { exportBookingsToCSV } from '../utils/exportUtils';

export const AdminBookings: React.FC = () => {
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState<string>('all');
  
  const { data: bookings, isLoading, error } = useBookings();

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: any }) =>
      updateBookingStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
      toast.success('Status actualizat cu succes');
    },
    onError: () => {
      toast.error('Eroare la actualizarea statusului');
    },
  });

  if (isLoading) {
    return <LoadingState message="Se încarcă rezervările..." />;
  }

  if (error) {
    return (
      <Container maxWidth="lg">
        <Typography color="error">Eroare la încărcarea datelor</Typography>
      </Container>
    );
  }

  const filteredBookings = bookings?.filter((booking) => 
    statusFilter === 'all' ? true : booking.status === statusFilter
  );

  const formatDate = (date: Date) => {
    return format(date, 'dd MMM yyyy', { locale: ro });
  };

  const formatTime = (date: Date) => {
    return format(date, 'HH:mm', { locale: ro });
  };

  const handleExport = () => {
    if (!filteredBookings || filteredBookings.length === 0) {
      toast.error('Nu există rezervări de exportat');
      return;
    }
    
    exportBookingsToCSV(filteredBookings);
    toast.success('Rezervările au fost exportate în format CSV');
  };

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 4 }}>
        <PageHeader 
          title="Toate Rezervările" 
          subtitle="Gestionează și monitorizează rezervările din platformă"
        />
        <Button
          variant="outlined"
          startIcon={<Download />}
          onClick={handleExport}
        >
          Export CSV
        </Button>
      </Box>

      {/* Filters */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <TextField
            select
            fullWidth
            label="Filtrare Status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <MenuItem value="all">Toate</MenuItem>
            <MenuItem value="pending">În așteptare</MenuItem>
            <MenuItem value="confirmed">Confirmate</MenuItem>
            <MenuItem value="completed">Completate</MenuItem>
            <MenuItem value="cancelled">Anulate</MenuItem>
          </TextField>
        </Grid>
      </Grid>

      {filteredBookings && filteredBookings.length === 0 ? (
        <EmptyState
          icon={CalendarMonth}
          message="Nu există rezervări"
          description="Nu s-au găsit rezervări pentru filtrul selectat"
        />
      ) : (
        <TableContainer component={Paper} sx={{ border: '1px solid', borderColor: 'divider' }}>
          <Table>
            <TableHead>
              <TableRow sx={{ bgcolor: 'grey.50' }}>
                <TableCell sx={{ fontWeight: 600 }}>Club</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Teren</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Data</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Ora</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Durata</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Preț</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Acțiuni</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredBookings?.map((booking) => (
                <TableRow 
                  key={booking.id}
                  sx={{ 
                    '&:hover': { bgcolor: 'grey.50' },
                    transition: 'background-color 0.2s'
                  }}
                >
                  <TableCell>{booking.clubName}</TableCell>
                  <TableCell>{booking.courtName}</TableCell>
                  <TableCell>{formatDate(booking.startTime)}</TableCell>
                  <TableCell>{formatTime(booking.startTime)}</TableCell>
                  <TableCell>{booking.duration} min</TableCell>
                  <TableCell>
                    <StatusChip status={booking.status} />
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>
                    {booking.totalPrice} RON
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', gap: 1 }}>
                      {booking.status === 'pending' && (
                        <Button
                          size="small"
                          variant="contained"
                          color="primary"
                          onClick={() =>
                            updateStatusMutation.mutate({
                              id: booking.id,
                              status: 'confirmed',
                            })
                          }
                          disabled={updateStatusMutation.isPending}
                        >
                          Confirmă
                        </Button>
                      )}
                      {booking.status === 'confirmed' && (
                        <Button
                          size="small"
                          variant="contained"
                          color="success"
                          onClick={() =>
                            updateStatusMutation.mutate({
                              id: booking.id,
                              status: 'completed',
                            })
                          }
                          disabled={updateStatusMutation.isPending}
                        >
                          Completează
                        </Button>
                      )}
                    </Box>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Container>
  );
};