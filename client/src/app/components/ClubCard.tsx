import {
  Card,
  CardContent,
  CardMedia,
  CardActions,
  Typography,
  Button,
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

        {club.rating != null && club.rating > 0 && (
          <Box className="flex items-center gap-2 mb-2">
            <Rating
              value={club.rating}
              precision={0.1}
              size="small"
              readOnly
              icon={<Star fontSize="inherit" />}
            />
            <Typography variant="body2" color="text.secondary">
              {club.rating.toFixed(1)}
              {club.reviewCount ? ` (${club.reviewCount} recenzii)` : ''}
            </Typography>
          </Box>
        )}

        {club.pricePerHour != null && club.pricePerHour > 0 && (
          <Typography
            variant="body2"
            color="primary.main"
            sx={{ mt: 2, fontWeight: 600 }}
          >
            de la {club.pricePerHour} RON/oră
          </Typography>
        )}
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
