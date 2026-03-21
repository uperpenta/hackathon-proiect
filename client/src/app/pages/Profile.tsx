import { useState } from "react";
import {
  Container,
  Box,
  Card,
  CardContent,
  Avatar,
  Chip,
  Typography,
  Button,
} from "@mui/material";
import { useNavigate } from "react-router";
import {
  PageHeader,
  BookingCard,
  LoadingState,
  EmptyState,
  ConfirmDialog,
  JoinGroupDialog,
} from "../components";
import { useBookings, useCancelBooking } from "../hooks";
import { useAuth } from "../context/AuthContext";
import { toast } from "sonner";
import { GroupAdd } from "@mui/icons-material";

export const Profile = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
  const [joinGroupDialogOpen, setJoinGroupDialogOpen] = useState(false);
  const [selectedBookingId, setSelectedBookingId] = useState<string | null>(
    null,
  );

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
          toast.success("Rezervare anulată cu succes");
          setCancelDialogOpen(false);
          setSelectedBookingId(null);
        },
        onError: () => {
          toast.error("Eroare la anularea rezervării");
        },
      });
    }
  };

  const getRoleLabel = (role: string) => {
    switch (role) {
      case "user":
        return "Utilizator";
      case "clubAdmin":
        return "Admin Club";
      case "staff":
        return "Personal";
      default:
        return role;
    }
  };

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <PageHeader title="Profilul Meu" />

      <Card sx={{ mb: 4 }}>
        <CardContent>
          <Box sx={{ display: "flex", alignItems: "center", gap: 3 }}>
            <Avatar
              sx={{
                width: { xs: 64, md: 80 },
                height: { xs: 64, md: 80 },
                bgcolor: "primary.main",
                fontSize: { xs: "1.5rem", md: "2rem" },
                fontWeight: 600,
              }}
            >
              {user?.name.charAt(0).toUpperCase()}
            </Avatar>
            <Box sx={{ flex: 1 }}>
              <Typography variant="h5" sx={{ fontWeight: 600, mb: 0.5 }}>
                {user?.name}
              </Typography>
              <Typography variant="body1" color="text.secondary" sx={{ mb: 1 }}>
                {user?.email}
              </Typography>
              <Chip
                label={getRoleLabel(user?.role || "")}
                color="primary"
                size="small"
                sx={{ fontWeight: 500 }}
              />
            </Box>
          </Box>
        </CardContent>
      </Card>

      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          mb: 4,
        }}
      >
        <Typography variant="h5" sx={{ fontWeight: 600 }}>
          Rezervările Mele
        </Typography>
        <Box sx={{ display: "flex", gap: 2 }}>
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
            onClick={() => navigate("/clubs")}
          >
            Rezervă Teren
          </Button>
        </Box>
      </Box>

      {isLoading ? (
        <LoadingState message="Se încarcă rezervările..." />
      ) : bookings && bookings.length > 0 ? (
        <Box sx={{ display: "flex", flexWrap: "wrap", gap: 3 }}>
          {bookings.map((booking) => (
            <Box
              key={booking.id}
              sx={{
                flex: "1 1 calc(33.333% - 16px)",
                minWidth: {
                  xs: "100%",
                  sm: "calc(50% - 12px)",
                  md: "calc(33.333% - 16px)",
                },
                maxWidth: {
                  xs: "100%",
                  sm: "calc(50% - 12px)",
                  md: "calc(33.333% - 16px)",
                },
                display: "flex",
              }}
            >
              <BookingCard
                booking={booking}
                onCancel={handleCancelClick}
                showActions
              />
            </Box>
          ))}
        </Box>
      ) : (
        <EmptyState
          icon="booking"
          title="Nu ai încă nicio rezervare"
          message="Explorează cluburile și rezervă primul tău teren de padel!"
          actionLabel="Descoperă Cluburi"
          onAction={() => navigate("/clubs")}
        />
      )}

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

      <JoinGroupDialog
        open={joinGroupDialogOpen}
        onClose={() => setJoinGroupDialogOpen(false)}
        userId={user?.id ?? ''}
      />
    </Container>
  );
};
