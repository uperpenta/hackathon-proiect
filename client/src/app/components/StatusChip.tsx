import { Chip } from "@mui/material";
import {
  CheckCircle,
  Schedule,
  Cancel,
  HourglassEmpty,
  Done,
} from "@mui/icons-material";
import type { ReactElement } from "react";
import type { BookingStatus } from "../types";

interface StatusChipProps {
  status: BookingStatus | undefined;
  size?: "small" | "medium";
}

export function StatusChip({ status, size = "small" }: StatusChipProps) {
  const statusConfig: Record<
    BookingStatus,
    {
      label: string;
      color:
        | "default"
        | "primary"
        | "secondary"
        | "error"
        | "info"
        | "success"
        | "warning";
      icon: ReactElement;
    }
  > = {
    pending: {
      label: "In asteptare",
      color: "warning",
      icon: <HourglassEmpty />,
    },
    confirmed: {
      label: "Confirmata",
      color: "success",
      icon: <CheckCircle />,
    },
    cancelled: {
      label: "Anulata",
      color: "error",
      icon: <Cancel />,
    },
    completed: {
      label: "Finalizata",
      color: "info",
      icon: <Done />,
    },
    "in-progress": {
      label: "In desfasurare",
      color: "primary",
      icon: <Schedule />,
    },
    "no-show": {
      label: "Lipsa",
      color: "default",
      icon: <Schedule />,
    },
  };

  const config = status ? statusConfig[status] : undefined;

  if (!config) {
    return (
      <Chip
        label={status ?? "Necunoscut"}
        size={size}
        sx={{ fontWeight: 500 }}
      />
    );
  }

  return (
    <Chip
      icon={config.icon}
      label={config.label}
      color={config.color}
      size={size}
      sx={{ fontWeight: 500 }}
    />
  );
}
