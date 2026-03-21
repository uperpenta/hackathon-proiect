import {
  Card,
  CardContent,
  CardMedia,
  CardActions,
  Typography,
  Button,
  Chip,
  Box,
  Rating,
} from "@mui/material";
import { LocationOn, Star } from "@mui/icons-material";
import { useNavigate } from "react-router";
import type { Club } from "../types";
import placeholderImg from "../../../assets/img-club.jpeg";

interface ClubCardProps {
  club: Club;
}

export function ClubCard({ club }: ClubCardProps) {
  const navigate = useNavigate();

  return (
    <Card
      sx={{
        height: "100%",
        display: "flex",
        width: "100%",
        flexDirection: "column",
        transition: "transform 0.2s, box-shadow 0.2s",
        "&:hover": {
          transform: "translateY(-4px)",
          boxShadow: 4,
        },
      }}
    >
      <CardMedia
        component="img"
        height="160"
        image={placeholderImg}
        alt={club.name}
        sx={{ objectFit: "cover" }}
      />
      <CardContent sx={{ flexGrow: 1 }}>
        <Typography
          variant="h6"
          component="h3"
          gutterBottom
          sx={{ fontWeight: 600 }}
        >
          {club.name}
        </Typography>

        <Box className="flex items-center gap-1 mb-2">
          <LocationOn sx={{ fontSize: 18, color: "text.secondary" }} />
          <Typography variant="body2" color="text.secondary">
            {club.city}
          </Typography>
        </Box>

        <Box className="flex items-center gap-2 mb-2">
          <Rating
            value={club.rating}
            precision={0.1}
            size="small"
            readOnly
            icon={<Star fontSize="inherit" />}
          />
          <Typography variant="body2" color="text.secondary">
            {club.rating.toFixed(1)} ({club.reviewCount} recenzii)
          </Typography>
        </Box>

        <Box className="flex flex-wrap gap-1 mt-2">
          {club.facilities.slice(0, 3).map((facility) => (
            <Chip
              key={facility}
              label={facility}
              size="small"
              sx={{
                bgcolor: "rgba(219, 229, 255, 0.5)",
                color: "primary.main",
                fontSize: "0.75rem",
              }}
            />
          ))}
          {club.facilities.length > 3 && (
            <Chip
              label={`+${club.facilities.length - 3}`}
              size="small"
              sx={{
                bgcolor: "rgba(219, 229, 255, 0.5)",
                color: "primary.main",
                fontSize: "0.75rem",
              }}
            />
          )}
        </Box>

        <Typography
          variant="body2"
          color="primary.main"
          sx={{ mt: 2, fontWeight: 600 }}
        >
          de la {club.pricePerHour} RON/oră
        </Typography>
      </CardContent>

      <CardActions sx={{ p: 2, pt: 0 }}>
        <Button
          fullWidth
          variant="contained"
          color="primary"
          onClick={() => navigate(`/clubs/${club.id}`)}
        >
          Vezi Detalii
        </Button>
      </CardActions>
    </Card>
  );
}
