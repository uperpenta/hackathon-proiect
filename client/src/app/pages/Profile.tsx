import { useState } from 'react';
import {
  Container,
  Box,
  Card,
  CardContent,
  Avatar,
  Grid,
  Chip,
  Typography,
  Button,
} from '@mui/material';
import { useNavigate } from 'react-router';
import { 
  PageHeader, 
  BookingCard, 
  LoadingState, 
  EmptyState, 
  ConfirmDialog,
  SkeletonCard,
  AnimatedCard,
  JoinGroupDialog
} from '../components';
import { useBookings, useCancelBooking } from '../hooks';
import { useAuth } from '../context/AuthContext';
import { toast } from 'sonner';
import { GroupAdd } from '@mui/icons-material';

export const Profile = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
  const [joinGroupDialogOpen, setJoinGroupDialogOpen] = useState(false);
  const [selectedBookingId, setSelectedBookingId] = useState<string | null>(null);

  const { data: bookings, isLoading } = useBookings(user?.id);
  const cancelMutation = useCancelBooking();

  const handleCancelClick = (bookingId: string) => {
    setSelectedBookingId(bookingId);
    setCancelDialogOpen(true);
  };

  const handleConfirmCancel = () => {
    if (selectedBookingId) {
      cancelMutation.mutate(selectedBookingId, {
        onSuccess: () => {
          toast.success('Rezervare anulată cu succes');
          setCancelDialogOpen(false);
          setSelectedBookingId(null);
        },
        onError: () => {
          toast.error('Eroare la anularea rezervării');
        },
      });
    }
  };

  const getRoleLabel = (role: string) => {
    switch (role) {
      case 'user': return 'Utilizator';
      case 'clubAdmin': return 'Admin Club';
      case 'staff': return 'Personal';
      default: return role;
    }
  };

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <PageHeader title="Profilul Meu" />

      <Card sx={{ mb: 4 }}>
        <CardContent>
          <Box className="flex items-center gap-4">
            <Avatar 
              sx={{ 
                width: { xs: 64, md: 80 }, 
                height: { xs: 64, md: 80 }, 
                bgcolor: 'primary.main', 
                fontSize: { xs: '1.5rem', md: '2rem' },
                fontWeight: 600
              }}
            >
              {user?.name.charAt(0).toUpperCase()}
            </Avatar>
            <Box className="flex-1">
              <Typography variant="h5" sx={{ fontWeight: 600, mb: 0.5 }}>
                {user?.name}
              </Typography>
              <Typography variant="body1" color="text.secondary" sx={{ mb: 1 }}>
                {user?.email}
              </Typography>
              <Chip
                label={getRoleLabel(user?.role || '')}
                color="primary"
                size="small"
                sx={{ fontWeight: 500 }}
              />
            </Box>
          </Box>
        </CardContent>
      </Card>

      <Box className="flex items-center justify-between mb-4">
        <Typography variant="h5" sx={{ fontWeight: 600 }}>
          Rezervările Mele
        </Typography>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Button 
            variant="outlined" 
            startIcon={<GroupAdd />}
            onClick={() => setJoinGroupDialogOpen(true)}
          >
            Alătură-te Grup
          </Button>
          <Button 
            variant="contained" 
            color="secondary"
            onClick={() => navigate('/clubs')}
          >
            Rezervă Teren
          </Button>
        </Box>
      </Box>

      {isLoading ? (
        <LoadingState message="Se încarcă rezervările..." />
      ) : bookings && bookings.length > 0 ? (
        <Grid container spacing={3}>
          {bookings.map((booking) => (
            <Grid item xs={12} md={6} key={booking.id}>
              <BookingCard
                booking={booking}
                onCancel={handleCancelClick}
                showActions
              />
            </Grid>
          ))}
        </Grid>
      ) : (
        <EmptyState
          icon="booking"
          title="Nu ai încă nicio rezervare"
          message="Explorează cluburile și rezervă primul tău teren de padel!"
          actionLabel="Descoperă Cluburi"
          onAction={() => navigate('/clubs')}
        />
      )}

      {/* Cancel Booking Dialog */}
      <ConfirmDialog
        open={cancelDialogOpen}
        title="Anulare Rezervare"
        message="Ești sigur că vrei să anulezi această rezervare? Această acțiune nu poate fi anulată."
        confirmLabel="Anulează Rezervarea"
        cancelLabel="Înapoi"
        onConfirm={handleConfirmCancel}
        onCancel={() => {
          setCancelDialogOpen(false);
          setSelectedBookingId(null);
        }}
        destructive
      />

      {/* Join Group Dialog */}
      <JoinGroupDialog
        open={joinGroupDialogOpen}
        onClose={() => setJoinGroupDialogOpen(false)}
        userId={user?.id}
      />
    </Container>
  );
};