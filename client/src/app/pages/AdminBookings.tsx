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
import { Download } from '@mui/icons-material';
import { format } from 'date-fns';
import { ro } from 'date-fns/locale';
import { toast } from 'sonner';
import { updateBookingStatus } from '../api/bookings';
import { PageHeader } from '../components/PageHeader';
import { LoadingState } from '../components/LoadingState';
import { EmptyState } from '../components/EmptyState';
import { StatusChip } from '../components/StatusChip';
import { useBookings } from '../hooks/useBookings';
import { exportBookingsToCSV } from '../utils/exportUtils';
import type { BookingStatus } from '../types';

export const AdminBookings: React.FC = () => {
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const { data: bookings, isLoading, error } = useBookings();

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: BookingStatus }) =>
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
    return <LoadingState message="Se incarca rezervarile..." />;
  }

  if (error) {
    return (
      <Container maxWidth="lg">
        <Typography color="error">Eroare la incarcarea datelor</Typography>
      </Container>
    );
  }

  const filteredBookings = bookings?.filter((booking) =>
    statusFilter === 'all' ? true : booking.status === statusFilter,
  );

  const formatDate = (date: Date) => format(date, 'dd MMM yyyy', { locale: ro });
  const formatTime = (date: Date) => format(date, 'HH:mm', { locale: ro });

  const handleExport = () => {
    if (!filteredBookings || filteredBookings.length === 0) {
      toast.error('Nu exista rezervari de exportat');
      return;
    }

    exportBookingsToCSV(filteredBookings);
    toast.success('Rezervarile au fost exportate in format CSV');
  };

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 4 }}>
        <PageHeader
          title="Toate Rezervarile"
          subtitle="Gestioneaza si monitorizeaza rezervarile din platforma"
        />
        <Button variant="outlined" startIcon={<Download />} onClick={handleExport}>
          Export CSV
        </Button>
      </Box>

      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <TextField
            select
            fullWidth
            label="Filtrare status"
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
          >
            <MenuItem value="all">Toate</MenuItem>
            <MenuItem value="pending">In asteptare</MenuItem>
            <MenuItem value="confirmed">Confirmate</MenuItem>
            <MenuItem value="completed">Completate</MenuItem>
            <MenuItem value="cancelled">Anulate</MenuItem>
          </TextField>
        </Grid>
      </Grid>

      {filteredBookings && filteredBookings.length === 0 ? (
        <EmptyState
          icon="booking"
          title="Nu exista rezervari"
          message="Nu s-au gasit rezervari pentru filtrul selectat"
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
                <TableCell sx={{ fontWeight: 600 }}>Pret</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Actiuni</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredBookings?.map((booking) => (
                <TableRow
                  key={booking.id}
                  sx={{
                    '&:hover': { bgcolor: 'grey.50' },
                    transition: 'background-color 0.2s',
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
                  <TableCell sx={{ fontWeight: 600 }}>{booking.totalPrice} RON</TableCell>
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
                          Confirma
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
                          Completeaza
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
