import React, { useState } from "react";
import {
  Container,
  Typography,
  Button,
  Box,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
} from "@mui/material";
import { toast } from "sonner";
import {
  CalendarMonth,
  CheckCircle,
  Pending,
  AttachMoney,
  Payment,
} from "@mui/icons-material";
import { PageHeader } from "../components/PageHeader";
import { LoadingState } from "../components/LoadingState";
import { EmptyState } from "../components/EmptyState";
import { BookingCard } from "../components/BookingCard";
import { SummaryCard } from "../components/SummaryCard";
import { useBookings, useUpdateBookingStatus } from "../hooks";
import type { Booking } from "../types";

export const StaffDashboard: React.FC = () => {
  const { data: bookings, isLoading, error } = useBookings();
  const updateStatusMutation = useUpdateBookingStatus();

  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [actionType, setActionType] = useState<
    "check-in" | "confirm-payment" | "mark-complete" | null
  >(null);

  const today = new Date().toISOString().split("T")[0];
  const todayBookings =
    bookings?.filter((booking) => {
      const bookingDate = new Date(booking.startTime)
        .toISOString()
        .split("T")[0];
      return bookingDate === today;
    }) || [];

  const confirmedBookings = todayBookings.filter(
    (booking) => booking.status === "confirmed",
  );
  const pendingBookings = todayBookings.filter(
    (booking) => booking.status === "pending",
  );
  const totalRevenue = todayBookings
    .filter((booking) => booking.paymentStatus === "paid")
    .reduce((sum, booking) => sum + booking.totalPrice, 0);

  const handleActionClick = (
    booking: Booking,
    action: "check-in" | "confirm-payment" | "mark-complete",
  ) => {
    setSelectedBooking(booking);
    setActionType(action);
    setConfirmDialogOpen(true);
  };

  const handleConfirmAction = async () => {
    if (!selectedBooking || !actionType) return;

    try {
      switch (actionType) {
        case "check-in":
          await updateStatusMutation.mutateAsync({
            id: selectedBooking.id,
            status: "in-progress",
          });
          toast.success("Check-in efectuat cu succes!");
          break;
        case "confirm-payment":
          await updateStatusMutation.mutateAsync({
            id: selectedBooking.id,
            status: "confirmed",
          });
          toast.success("Plata confirmata!");
          break;
        case "mark-complete":
          await updateStatusMutation.mutateAsync({
            id: selectedBooking.id,
            status: "completed",
          });
          toast.success("Rezervare marcata ca finalizata!");
          break;
      }

      setConfirmDialogOpen(false);
      setSelectedBooking(null);
      setActionType(null);
    } catch {
      toast.error("Eroare la actualizarea statusului");
    }
  };

  const getActionDialogContent = () => {
    if (!selectedBooking || !actionType) return { title: "", message: "" };

    switch (actionType) {
      case "check-in":
        return {
          title: "Confirma Check-in",
          message: `Confirma check-in pentru ${selectedBooking.clubName} - ${selectedBooking.courtName}?`,
        };
      case "confirm-payment":
        return {
          title: "Confirma Plata",
          message: `Confirma ca plata de ${selectedBooking.totalPrice} RON a fost primita?`,
        };
      case "mark-complete":
        return {
          title: "Finalizeaza Rezervare",
          message: "Marcheaza aceasta rezervare ca finalizata?",
        };
      default:
        return { title: "", message: "" };
    }
  };

  if (isLoading) return <LoadingState message="Se incarca rezervarile..." />;
  if (error) {
    return (
      <Container maxWidth="lg">
        <Typography color="error">Eroare la incarcarea datelor</Typography>
      </Container>
    );
  }

  const dialogContent = getActionDialogContent();

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <PageHeader
        title="Dashboard Staff"
        subtitle="Gestioneaza rezervarile si activitatea zilnica"
      />

      <Box
        sx={{
          display: "flex",
          flexDirection: { xs: "column", sm: "row" },
          gap: 3,
          mb: 4,
        }}
      >
        {[
          {
            title: "Rezervari Astazi",
            value: todayBookings.length,
            icon: CalendarMonth,
            color: "primary",
            subtitle: "total programate",
          },
          {
            title: "In Asteptare",
            value: pendingBookings.length,
            icon: Pending,
            color: "warning",
            subtitle: "neconfirmate",
          },
          {
            title: "Confirmate",
            value: confirmedBookings.length,
            icon: CheckCircle,
            color: "info",
            subtitle: "active",
          },
          {
            title: "Venituri Astazi",
            value: `${totalRevenue.toFixed(0)} RON`,
            icon: AttachMoney,
            color: "success",
            subtitle: "incasate",
          },
        ].map((card) => (
          <Box key={card.title} sx={{ flex: 1 }}>
            <SummaryCard
              title={card.title}
              value={card.value}
              icon={card.icon}
              color={card.color as "primary" | "warning" | "info" | "success"}
              subtitle={card.subtitle}
            />
          </Box>
        ))}
      </Box>

      <Box sx={{ mb: 3 }}>
        <Typography variant="h5" sx={{ mb: 3, fontWeight: 600 }}>
          Rezervari pentru Astazi
        </Typography>

        {todayBookings.length === 0 ? (
          <EmptyState
            icon="booking"
            title="Nu exista rezervari pentru astazi"
            message="Verifica din nou mai tarziu pentru actualizari"
          />
        ) : (
          <Box
            sx={{
              display: "flex",
              flexWrap: "wrap",
              gap: 3,
            }}
          >
            {todayBookings.map((booking) => (
              <Box
                key={booking.id}
                sx={{
                  flex: "1 1 calc(50% - 12px)",
                  minWidth: { xs: "100%", md: "calc(50% - 12px)" },
                  maxWidth: { xs: "100%", md: "calc(50% - 12px)" },
                  display: "flex",
                  flexDirection: "column",
                }}
              >
                <BookingCard
                  booking={booking}
                  sx={{ height: "100%" }}
                  actions={
                    <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
                      {booking.status === "confirmed" && (
                        <Button
                          variant="contained"
                          size="small"
                          color="success"
                          startIcon={<CheckCircle />}
                          onClick={() => handleActionClick(booking, "check-in")}
                          disabled={updateStatusMutation.isPending}
                        >
                          Check-in
                        </Button>
                      )}
                      {booking.status === "pending" &&
                        booking.paymentStatus === "pending" && (
                          <Button
                            variant="contained"
                            size="small"
                            color="primary"
                            startIcon={<Payment />}
                            onClick={() =>
                              handleActionClick(booking, "confirm-payment")
                            }
                            disabled={updateStatusMutation.isPending}
                          >
                            Confirma Plata
                          </Button>
                        )}
                      {booking.status === "in-progress" && (
                        <Button
                          variant="contained"
                          size="small"
                          color="info"
                          startIcon={<CheckCircle />}
                          onClick={() =>
                            handleActionClick(booking, "mark-complete")
                          }
                          disabled={updateStatusMutation.isPending}
                        >
                          Finalizeaza
                        </Button>
                      )}
                    </Box>
                  }
                />
              </Box>
            ))}
          </Box>
        )}
      </Box>

      <Dialog
        open={confirmDialogOpen}
        onClose={() =>
          !updateStatusMutation.isPending && setConfirmDialogOpen(false)
        }
      >
        <DialogTitle>{dialogContent.title}</DialogTitle>
        <DialogContent>
          <Alert severity="info" sx={{ mb: 2 }}>
            {dialogContent.message}
          </Alert>
          {selectedBooking && (
            <Box sx={{ bgcolor: "grey.50", p: 2, borderRadius: 1 }}>
              <Typography variant="body2" sx={{ mb: 0.5 }}>
                <strong>Club:</strong> {selectedBooking.clubName}
              </Typography>
              <Typography variant="body2" sx={{ mb: 0.5 }}>
                <strong>Teren:</strong> {selectedBooking.courtName}
              </Typography>
              <Typography variant="body2" sx={{ mb: 0.5 }}>
                <strong>Ora:</strong>{" "}
                {new Date(selectedBooking.startTime).toLocaleTimeString(
                  "ro-RO",
                  { hour: "2-digit", minute: "2-digit" },
                )}
              </Typography>
              {actionType === "confirm-payment" && (
                <Typography
                  variant="body2"
                  sx={{ fontWeight: 600, color: "primary.main", mt: 1 }}
                >
                  <strong>Suma:</strong> {selectedBooking.totalPrice} RON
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
            Anuleaza
          </Button>
          <Button
            onClick={handleConfirmAction}
            variant="contained"
            disabled={updateStatusMutation.isPending}
          >
            {updateStatusMutation.isPending ? "Se proceseaza..." : "Confirma"}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};
