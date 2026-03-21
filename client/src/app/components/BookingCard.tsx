import { Card, CardContent, Typography, Box, Button } from "@mui/material";
import type { SxProps, Theme } from "@mui/material";
import {
  Cancel,
  CalendarMonth,
  Schedule,
  LocationOn,
  Payments,
} from "@mui/icons-material";
import { StatusChip } from "./StatusChip";
import type { Booking } from "../types";
import { format } from "date-fns";
import { ro } from "date-fns/locale";

interface BookingCardProps {
  booking: Booking;
  onCancel?: (bookingId: string) => void;
  onViewDetails?: (bookingId: string) => void;
  showActions?: boolean;
  actions?: React.ReactNode;
  sx?: SxProps<Theme>;
}

export function BookingCard({
  booking,
  onCancel,
  onViewDetails,
  showActions = true,
  actions,
  sx,
}: BookingCardProps) {
  const canCancel =
    booking.status === "pending" || booking.status === "confirmed";

  const formatTime = (date: Date) => format(date, "HH:mm", { locale: ro });
  const formatDate = (date: Date) =>
    format(date, "dd MMM yyyy", { locale: ro });

  return (
    <Card
      sx={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        border: "1px solid",
        borderColor: "divider",
        "&:hover": { borderColor: "primary.main", boxShadow: 3 },
        transition: "all 0.2s",
        ...sx,
      }}
    >
      <CardContent
        sx={{
          p: 3,
          "&:last-child": { pb: 3 },
          display: "flex",
          flexDirection: "column",
          flex: 1,
        }}
      >
        {/* Header */}
        <Box
          sx={{
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "space-between",
            mb: 3,
          }}
        >
          <Typography variant="h6" sx={{ fontWeight: 600 }}>
            {booking.courtName}
          </Typography>
          <StatusChip status={booking.status} />
        </Box>

        {/* Info rows */}
        <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5, mb: 3 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
            <CalendarMonth
              sx={{ fontSize: 20, color: "text.secondary", flexShrink: 0 }}
            />
            <Typography variant="body2">
              {formatDate(booking.startTime)}
            </Typography>
          </Box>

          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
            <Schedule
              sx={{ fontSize: 20, color: "text.secondary", flexShrink: 0 }}
            />
            <Typography variant="body2">
              {formatTime(booking.startTime)} - {formatTime(booking.endTime)}
              <Typography
                component="span"
                variant="body2"
                color="text.secondary"
                sx={{ ml: 1 }}
              >
                ({booking.duration} min)
              </Typography>
            </Typography>
          </Box>

          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
            <LocationOn
              sx={{ fontSize: 20, color: "text.secondary", flexShrink: 0 }}
            />
            <Typography variant="body2" color="text.secondary">
              {booking.clubName}
            </Typography>
          </Box>

          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
            <Payments
              sx={{ fontSize: 20, color: "text.secondary", flexShrink: 0 }}
            />
            <Typography
              variant="body2"
              sx={{ fontWeight: 600, color: "primary.main" }}
            >
              {booking.totalPrice} RON
            </Typography>
            {booking.paymentStatus === "pending" && (
              <Typography variant="caption" color="warning.main">
                (Neplătit)
              </Typography>
            )}
            {booking.paymentStatus === "paid" && (
              <Typography variant="caption" color="success.main">
                (Plătit)
              </Typography>
            )}
          </Box>
        </Box>

        {/* Group code */}
        {booking.groupCode && (
          <Box
            sx={{
              p: 2,
              bgcolor: "rgba(219, 229, 255, 0.3)",
              borderRadius: 1,
              mb: 2,
            }}
          >
            <Typography variant="caption" color="text.secondary">
              Cod Grup:
            </Typography>
            <Typography
              variant="body2"
              sx={{ fontWeight: 600, fontFamily: "monospace" }}
            >
              {booking.groupCode}
            </Typography>
          </Box>
        )}

        {/* Actions — pushed to bottom */}
        {showActions && (
          <Box
            sx={{
              display: "flex",
              gap: 1.5,
              mt: "auto",
              pt: 2,
              flexWrap: "wrap",
            }}
          >
            {onViewDetails && (
              <Button
                variant="outlined"
                size="medium"
                fullWidth
                onClick={() => onViewDetails(booking.id)}
              >
                Detalii
              </Button>
            )}
            {canCancel && onCancel && (
              <Button
                variant="outlined"
                color="error"
                size="medium"
                startIcon={<Cancel />}
                onClick={() => onCancel(booking.id)}
              >
                Anulează
              </Button>
            )}
            {actions}
          </Box>
        )}
      </CardContent>
    </Card>
  );
}
