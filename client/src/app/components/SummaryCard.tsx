import { Card, CardContent, Box, Typography } from "@mui/material";
import { TrendingUp, TrendingDown, Remove } from "@mui/icons-material";
import type { SvgIconComponent } from "@mui/icons-material";

interface SummaryCardProps {
  title: string;
  value: string | number;
  icon: SvgIconComponent;
  trend?: { value: number; direction: "up" | "down" | "neutral" };
  subtitle?: string;
  color?: "primary" | "secondary" | "success" | "warning" | "error" | "info";
}

export function SummaryCard({
  title,
  value,
  icon: Icon,
  trend,
  subtitle,
  color = "primary",
}: SummaryCardProps) {
  const getTrendIcon = () => {
    if (!trend) return null;
    switch (trend.direction) {
      case "up":
        return <TrendingUp fontSize="small" />;
      case "down":
        return <TrendingDown fontSize="small" />;
      case "neutral":
        return <Remove fontSize="small" />;
    }
  };

  const getTrendColor = () => {
    if (!trend) return "text.secondary";
    switch (trend.direction) {
      case "up":
        return "success.main";
      case "down":
        return "error.main";
      case "neutral":
        return "text.secondary";
    }
  };

  return (
    <Card
      sx={{
        height: "100%",
        border: "1px solid",
        borderColor: "divider",
        "&:hover": { borderColor: `${color}.main`, boxShadow: 3 },
        transition: "all 0.2s",
      }}
    >
      <CardContent sx={{ p: 3, "&:last-child": { pb: 3 } }}>
        <Box
          sx={{
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "space-between",
            mb: 2,
          }}
        >
          <Typography
            variant="body1"
            color="text.secondary"
            sx={{ fontWeight: 500 }}
          >
            {title}
          </Typography>
          <Box
            sx={{
              p: 1.5,
              bgcolor: `${color}.main`,
              borderRadius: 2,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Icon sx={{ fontSize: 28, color: "white" }} />
          </Box>
        </Box>

        <Typography
          variant="h3"
          component="div"
          sx={{ fontWeight: 700, mb: 1 }}
        >
          {value}
        </Typography>

        {(trend || subtitle) && (
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            {trend && (
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 0.5,
                  color: getTrendColor(),
                }}
              >
                {getTrendIcon()}
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                  {Math.abs(trend.value)}%
                </Typography>
              </Box>
            )}
            {subtitle && (
              <Typography variant="body2" color="text.secondary">
                {subtitle}
              </Typography>
            )}
          </Box>
        )}
      </CardContent>
    </Card>
  );
}
