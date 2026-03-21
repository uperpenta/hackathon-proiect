import React, { useState } from 'react';
import {
  Container,
  Typography,
  Grid,
  Button,
  Box,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
} from '@mui/material';
import { toast } from 'sonner';
import { 
  CalendarMonth, 
  CheckCircle, 
  Pending,
  AttachMoney,
  Payment
} from '@mui/icons-material';
import { PageHeader } from '../components/PageHeader';
import { LoadingState } from '../components/LoadingState';
import { EmptyState } from '../components/EmptyState';
import { BookingCard } from '../components/BookingCard';
import { SummaryCard } from '../components/SummaryCard';
import { useBookings, useUpdateBookingStatus } from '../hooks';

export const StaffDashboard: React.FC = () => {
  const { data: bookings, isLoading, error } = useBookings();
  const updateStatusMutation = useUpdateBookingStatus();
  
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState<any>(null);
  const [actionType, setActionType] = useState<'check-in' | 'confirm-payment' | 'mark-complete' | null>(null);

  const today = new Date().toISOString().split('T')[0];
  const todayBookings = bookings?.filter((b) => {
    const bookingDate = new Date(b.startTime).toISOString().split('T')[0];
    return bookingDate === today;
  }) || [];
  
  const confirmedBookings = todayBookings.filter((b) => b.status === 'confirmed');
  const pendingBookings = todayBookings.filter((b) => b.status === 'pending');
  const completedBookings = todayBookings.filter((b) => b.status === 'completed');
  const totalRevenue = todayBookings
    .filter(b => b.paymentStatus === 'paid')
    .reduce((sum, b) => sum + b.totalPrice, 0);

  const handleActionClick = (booking: any, action: 'check-in' | 'confirm-payment' | 'mark-complete') => {
    setSelectedBooking(booking);
    setActionType(action);
    setConfirmDialogOpen(true);
  };

  const handleConfirmAction = async () => {
    if (!selectedBooking || !actionType) return;

    try {
      switch (actionType) {
        case 'check-in':
          await updateStatusMutation.mutateAsync({
            id: selectedBooking.id,
            status: 'in-progress',
          });
          toast.success('Check-in efectuat cu succes!');
          break;
          
        case 'confirm-payment':
          await updateStatusMutation.mutateAsync({
            id: selectedBooking.id,
            status: 'confirmed',
          });
          toast.success('Plata confirmată!');
          break;
          
        case 'mark-complete':
          await updateStatusMutation.mutateAsync({
            id: selectedBooking.id,
            status: 'completed',
          });
          toast.success('Rezervare marcată ca finalizată!');
          break;
      }
      
      setConfirmDialogOpen(false);
      setSelectedBooking(null);
      setActionType(null);
    } catch (error) {
      toast.error('Eroare la actualizarea statusului');
    }
  };

  const getActionDialogContent = () => {
    if (!selectedBooking || !actionType) return { title: '', message: '' };

    switch (actionType) {
      case 'check-in':
        return {
          title: 'Confirmă Check-in',
          message: `Confirmă check-in pentru ${selectedBooking.clubName} - ${selectedBooking.courtName}?`,
        };
      case 'confirm-payment':
        return {
          title: 'Confirmă Plată',
          message: `Confirmă că plata de ${selectedBooking.totalPrice} RON a fost primită?`,
        };
      case 'mark-complete':
        return {
          title: 'Finalizează Rezervare',
          message: `Marchează această rezervare ca finalizată?`,
        };
      default:
        return { title: '', message: '' };
    }
  };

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

  const dialogContent = getActionDialogContent();

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <PageHeader 
        title="Dashboard Staff" 
        subtitle="Gestionează rezervările și activitatea zilnică"
      />

      {/* Today's Summary */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <SummaryCard
            title="Rezervări Astăzi"
            value={todayBookings.length}
            icon={CalendarMonth}
            color="primary"
            subtitle="total programate"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <SummaryCard
            title="În Așteptare"
            value={pendingBookings.length}
            icon={Pending}
            color="warning"
            subtitle="necnfirmate"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <SummaryCard
            title="Confirmate"
            value={confirmedBookings.length}
            icon={CheckCircle}
            color="info"
            subtitle="active"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <SummaryCard
            title="Venituri Astăzi"
            value={`${totalRevenue.toFixed(0)} RON`}
            icon={AttachMoney}
            color="success"
            subtitle="încasate"
          />
        </Grid>
      </Grid>

      {/* Today's Bookings */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="h5" sx={{ mb: 3, fontWeight: 600 }}>
          Rezervări pentru Astăzi
        </Typography>

        {todayBookings.length === 0 ? (
          <EmptyState
            icon={CalendarMonth}
            message="Nu există rezervări pentru astăzi"
            description="Verifică din nou mai târziu pentru actualizări"
          />
        ) : (
          <Grid container spacing={3}>
            {todayBookings.map((booking) => (
              <Grid item xs={12} md={6} key={booking.id}>
                <BookingCard
                  booking={booking}
                  actions={
                    <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                      {/* Check-in button for confirmed bookings */}
                      {booking.status === 'confirmed' && (
                        <Button
                          variant="contained"
                          size="small"
                          color="success"
                          startIcon={<CheckCircle />}
                          onClick={() => handleActionClick(booking, 'check-in')}
                          disabled={updateStatusMutation.isPending}
                        >
                          Check-in
                        </Button>
                      )}
                      
                      {/* Confirm payment for pending bookings */}
                      {booking.status === 'pending' && booking.paymentStatus === 'pending' && (
                        <Button
                          variant="contained"
                          size="small"
                          color="primary"
                          startIcon={<Payment />}
                          onClick={() => handleActionClick(booking, 'confirm-payment')}
                          disabled={updateStatusMutation.isPending}
                        >
                          Confirmă Plată
                        </Button>
                      )}
                      
                      {/* Mark as complete for in-progress bookings */}
                      {booking.status === 'in-progress' && (
                        <Button
                          variant="contained"
                          size="small"
                          color="info"
                          startIcon={<CheckCircle />}
                          onClick={() => handleActionClick(booking, 'mark-complete')}
                          disabled={updateStatusMutation.isPending}
                        >
                          Finalizează
                        </Button>
                      )}
                    </Box>
                  }
                />
              </Grid>
            ))}
          </Grid>
        )}
      </Box>
      
      {/* Confirmation Dialog */}
      <Dialog open={confirmDialogOpen} onClose={() => !updateStatusMutation.isPending && setConfirmDialogOpen(false)}>
        <DialogTitle>{dialogContent.title}</DialogTitle>
        <DialogContent>
          <Alert severity="info" sx={{ mb: 2 }}>
            {dialogContent.message}
          </Alert>
          {selectedBooking && (
            <Box sx={{ bgcolor: 'grey.50', p: 2, borderRadius: 1 }}>
              <Typography variant="body2" sx={{ mb: 0.5 }}>
                <strong>Club:</strong> {selectedBooking.clubName}
              </Typography>
              <Typography variant="body2" sx={{ mb: 0.5 }}>
                <strong>Teren:</strong> {selectedBooking.courtName}
              </Typography>
              <Typography variant="body2" sx={{ mb: 0.5 }}>
                <strong>Ora:</strong> {new Date(selectedBooking.startTime).toLocaleTimeString('ro-RO', { hour: '2-digit', minute: '2-digit' })}
              </Typography>
              {actionType === 'confirm-payment' && (
                <Typography variant="body2" sx={{ fontWeight: 600, color: 'primary.main', mt: 1 }}>
                  <strong>Sumă:</strong> {selectedBooking.totalPrice} RON
                </Typography>
              )}
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button 
            onClick={() => setConfirmDialogOpen(false)}
            disabled={updateStatusMutation.isPending}
          >
            Anulează
          </Button>
          <Button 
            onClick={handleConfirmAction}
            variant="contained"
            disabled={updateStatusMutation.isPending}
          >
            {updateStatusMutation.isPending ? 'Se procesează...' : 'Confirmă'}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};