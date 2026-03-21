import { useState } from "react";
import {
  Container,
  Typography,
  Box,
  Grid,
  Divider,
  Rating,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
} from "@mui/material";
import { useParams, useNavigate } from "react-router";
import {
  PageHeader,
  CourtCard,
  ReviewCard,
  LoadingState,
  EmptyState,
} from "../components";
import { useClub, useCourts, useReviews, useSubmitReview, useCourtAvailability } from "../hooks";
import { useAuth } from "../context/AuthContext";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import RateReviewIcon from "@mui/icons-material/RateReview";
import placeHolcderImage from "../../../assets/img-club.jpeg";
import { toast } from "sonner";

export const ClubDetails = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const [reviewDialogOpen, setReviewDialogOpen] = useState(false);
  const [newRating, setNewRating] = useState<number | null>(5);
  const [newComment, setNewComment] = useState("");
  const [availabilityDate, setAvailabilityDate] = useState("");

  const { data: club, isLoading: clubLoading } = useClub(id!);
  const { data: courts, isLoading: courtsLoading } = useCourts(id!);
  const { data: reviews, isLoading: reviewsLoading } = useReviews(id!);
  const { data: courtAvailability } = useCourtAvailability(id!, availabilityDate);
  const submitReviewMutation = useSubmitReview();

  const getCourtAvailability = (courtId: string) =>
    courtAvailability?.find((a) => String(a.courtId) === courtId)?.availability ?? "available";

  const handleSubmitReview = () => {
    if (!user || !id || !newRating) return;

    submitReviewMutation.mutate(
      {
        clubId: id,
        rating: newRating,
        comment: newComment,
      },
      {
        onSuccess: () => {
          toast.success("Recenzie adaugata cu succes!");
          setReviewDialogOpen(false);
          setNewRating(5);
          setNewComment("");
        },
        onError: () => {
          toast.error("Eroare la adaugarea recenziei");
        },
      },
    );
  };

  if (clubLoading) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <LoadingState message="Se incarca detaliile clubului..." />
      </Container>
    );
  }

  if (!club) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <EmptyState
          icon="folder"
          title="Club negasit"
          message="Clubul pe care il cauti nu exista sau a fost sters"
          actionLabel="Inapoi la cluburi"
          onAction={() => navigate("/clubs")}
        />
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <PageHeader
        breadcrumbs={[
          { label: "Cluburi", href: "/clubs" },
          { label: club.name },
        ]}
        title={club.name}
      />

      <Box
        component="img"
        src={placeHolcderImage}
        alt={club.name}
        sx={{
          width: "100%",
          height: { xs: 250, md: 400 },
          objectFit: "cover",
          borderRadius: 2,
          mb: 4,
        }}
      />

      <Grid container spacing={4} sx={{ mb: 4 }}>
        <Grid size={{ xs: 12, md: 8 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
            <LocationOnIcon sx={{ color: "text.secondary" }} />
            <Typography variant="body1" color="text.secondary">
              {club.address}
            </Typography>
          </Box>

          {club.rating != null && club.rating > 0 && (
            <Box sx={{ display: "flex", alignItems: "center", mb: 3 }}>
              <Rating value={club.rating} precision={0.1} readOnly />
              <Typography variant="body1" sx={{ ml: 1 }}>
                {club.rating.toFixed(1)}
                {club.reviewCount ? ` (${club.reviewCount} recenzii)` : ''}
              </Typography>
            </Box>
          )}

          {club.description && (
            <Typography variant="body1" paragraph sx={{ lineHeight: 1.8 }}>
              {club.description}
            </Typography>
          )}

        </Grid>

        <Grid size={{ xs: 12, md: 4 }}>
          <Box
            sx={{
              p: 3,
              bgcolor: "rgba(0, 93, 143, 0.05)",
              borderRadius: 2,
              border: "2px solid",
              borderColor: "primary.main",
            }}
          >
            <Typography variant="h6" sx={{ mb: 1, fontWeight: 600 }}>
              Pret de la:
            </Typography>
            <Typography color="primary.main" sx={{ fontWeight: 700 }}>
              {club.pricePerHour ?? '—'} RON / h
            </Typography>
          </Box>
        </Grid>
      </Grid>

      <Divider sx={{ my: 4 }} />

      <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 3 }}>
        <Typography variant="h5" sx={{ fontWeight: 600 }}>
          Terenuri Disponibile
        </Typography>
        <TextField
          type="date"
          size="small"
          label="Verifică disponibilitate"
          slotProps={{
            inputLabel: { shrink: true },
            htmlInput: { min: new Date().toISOString().split("T")[0] },
          }}
          value={availabilityDate}
          onChange={(e) => setAvailabilityDate(e.target.value)}
          sx={{ width: 220 }}
        />
      </Box>

      {courtsLoading ? (
        <LoadingState message="Se incarca terenurile..." />
      ) : courts && courts.length > 0 ? (
        <Grid container spacing={3} sx={{ mb: 4 }}>
          {courts.map((court) => (
            <Grid size={{ xs: 12, sm: 6, md: 4 }} key={court.id}>
              <CourtCard
                court={court}
                availability={availabilityDate ? getCourtAvailability(court.id) : "available"}
              />
            </Grid>
          ))}
        </Grid>
      ) : (
        <EmptyState
          icon="court"
          title="Nu sunt terenuri disponibile"
          message="Acest club nu are terenuri inregistrate momentan"
        />
      )}

      <Divider sx={{ my: 4 }} />

      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          mb: 3,
        }}
      >
        <Typography variant="h5" sx={{ fontWeight: 600 }}>
          Recenzii ({reviews?.length || 0})
        </Typography>
        {isAuthenticated && (
          <Button
            variant="outlined"
            startIcon={<RateReviewIcon />}
            onClick={() => setReviewDialogOpen(true)}
          >
            Scrie o recenzie
          </Button>
        )}
      </Box>

      {reviewsLoading ? (
        <LoadingState message="Se incarca recenziile..." />
      ) : reviews && reviews.length > 0 ? (
        <Box className="flex flex-col gap-3">
          {reviews.map((review) => (
            <ReviewCard key={review.id} review={review} />
          ))}
        </Box>
      ) : (
        <EmptyState
          icon="folder"
          title="Nu exista recenzii inca"
          message={
            isAuthenticated
              ? "Fii primul care lasa o recenzie pentru acest club!"
              : "Autentifica-te pentru a lasa prima recenzie!"
          }
          actionLabel={isAuthenticated ? "Scrie o recenzie" : "Autentifica-te"}
          onAction={() =>
            isAuthenticated ? setReviewDialogOpen(true) : navigate("/login")
          }
        />
      )}

      <Dialog
        open={reviewDialogOpen}
        onClose={() => setReviewDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Scrie o recenzie pentru {club.name}</DialogTitle>
        <DialogContent>
          <Box sx={{ mb: 3, mt: 1 }}>
            <Typography variant="body2" sx={{ mb: 1 }}>
              Evaluarea ta
            </Typography>
            <Rating
              value={newRating}
              onChange={(_, newValue) => setNewRating(newValue)}
              size="large"
            />
          </Box>
          <TextField
            fullWidth
            multiline
            rows={4}
            label="Comentariul tau"
            placeholder="Descrie experienta ta la acest club..."
            value={newComment}
            onChange={(event) => setNewComment(event.target.value)}
            helperText="Optional: Partajeaza detalii despre terenuri, facilitati sau servicii"
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setReviewDialogOpen(false)}>Anuleaza</Button>
          <Button
            onClick={handleSubmitReview}
            variant="contained"
            disabled={!newRating || submitReviewMutation.isPending}
          >
            {submitReviewMutation.isPending
              ? "Se trimite..."
              : "Publica recenzia"}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};
