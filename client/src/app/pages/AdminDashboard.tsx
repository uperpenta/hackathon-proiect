import React, { useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Container,
  Grid,
  IconButton,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import {
  Add,
  AttachMoney,
  CalendarMonth,
  CheckCircle,
  DeleteOutline,
  Pending,
  People,
  Store,
  TrendingUp,
} from '@mui/icons-material';
import { toast } from 'sonner';
import { LoadingState, PageHeader, SummaryCard } from '../components';
import { useAdminStats, useCreateClubWithCourts } from '../hooks';

interface CourtFormState {
  name: string;
  type: 'indoor' | 'outdoor';
  surface: 'glass' | 'synthetic' | 'grass';
  pricePerHour: string;
  features: string;
}

interface ClubFormState {
  name: string;
  city: string;
  address: string;
  description: string;
  imageUrl: string;
  facilities: string;
  pricePerHour: string;
}

const emptyCourt = (): CourtFormState => ({
  name: '',
  type: 'indoor',
  surface: 'glass',
  pricePerHour: '',
  features: '',
});

const emptyClub: ClubFormState = {
  name: '',
  city: '',
  address: '',
  description: '',
  imageUrl: '',
  facilities: '',
  pricePerHour: '',
};

export const AdminDashboard: React.FC = () => {
  const { data: stats, isLoading, error } = useAdminStats();
  const createClubMutation = useCreateClubWithCourts();
  const [clubForm, setClubForm] = useState<ClubFormState>(emptyClub);
  const [courts, setCourts] = useState<CourtFormState[]>([emptyCourt()]);

  const handleClubFieldChange = (field: keyof ClubFormState, value: string) => {
    setClubForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleCourtFieldChange = (
    index: number,
    field: keyof CourtFormState,
    value: string,
  ) => {
    setCourts((prev) =>
      prev.map((court, courtIndex) =>
        courtIndex === index
          ? {
              ...court,
              [field]: value,
            }
          : court,
      ),
    );
  };

  const handleAddCourt = () => {
    setCourts((prev) => [...prev, emptyCourt()]);
  };

  const handleRemoveCourt = (index: number) => {
    setCourts((prev) =>
      prev.length === 1 ? prev : prev.filter((_, courtIndex) => courtIndex !== index),
    );
  };

  const handleSubmit = () => {
    if (
      !clubForm.name.trim() ||
      !clubForm.city.trim() ||
      !clubForm.address.trim() ||
      !clubForm.description.trim() ||
      !clubForm.pricePerHour.trim()
    ) {
      toast.error('Completeaza toate campurile obligatorii ale clubului');
      return;
    }

    const invalidCourt = courts.find((court) => !court.name.trim() || !court.pricePerHour.trim());

    if (invalidCourt) {
      toast.error('Fiecare teren trebuie sa aiba nume si pret');
      return;
    }

    createClubMutation.mutate(
      {
        club: {
          name: clubForm.name.trim(),
          city: clubForm.city.trim(),
          address: clubForm.address.trim(),
          description: clubForm.description.trim(),
          imageUrl: clubForm.imageUrl.trim(),
          facilities: clubForm.facilities
            .split(',')
            .map((item) => item.trim())
            .filter(Boolean),
          pricePerHour: Number(clubForm.pricePerHour),
        },
        courts: courts.map((court) => ({
          name: court.name.trim(),
          type: court.type,
          surface: court.surface,
          pricePerHour: Number(court.pricePerHour),
          features: court.features
            .split(',')
            .map((item) => item.trim())
            .filter(Boolean),
        })),
      },
      {
        onSuccess: (result) => {
          toast.success(`Clubul ${result.club.name} a fost adaugat cu succes`);
          setClubForm(emptyClub);
          setCourts([emptyCourt()]);
        },
        onError: () => {
          toast.error('Nu am reusit sa adaug clubul');
        },
      },
    );
  };

  if (isLoading) {
    return <LoadingState message="Se incarca statisticile..." />;
  }

  if (error) {
    return (
      <Container maxWidth="lg">
        <Typography color="error">Eroare la incarcarea datelor</Typography>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <PageHeader
        title="Dashboard Admin"
        subtitle="Privire de ansamblu si administrare cluburi"
      />

      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <SummaryCard
            title="Total Rezervari"
            value={stats?.totalBookings || 0}
            icon={CalendarMonth}
            color="primary"
            trend={{ value: 12, direction: 'up' }}
            subtitle="fata de luna trecuta"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <SummaryCard
            title="Venituri Totale"
            value={`${stats?.totalRevenue || 0} RON`}
            icon={AttachMoney}
            color="success"
            trend={{ value: 8, direction: 'up' }}
            subtitle="din aceasta luna"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <SummaryCard
            title="Rezervari Active"
            value={stats?.activeBookings || 0}
            icon={Pending}
            color="info"
            subtitle="in asteptare"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <SummaryCard
            title="Rezervari Completate"
            value={stats?.completedBookings || 0}
            icon={CheckCircle}
            color="success"
            subtitle="finalizate cu succes"
          />
        </Grid>
      </Grid>

      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid size={{ xs: 12, md: 4 }}>
          <SummaryCard
            title="Cluburi Active"
            value={stats?.totalClubs || 0}
            icon={Store}
            color="primary"
            subtitle="pe platforma"
          />
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <SummaryCard
            title="Utilizatori Inregistrati"
            value={stats?.totalUsers || 0}
            icon={People}
            color="info"
            trend={{ value: 15, direction: 'up' }}
            subtitle="fata de luna trecuta"
          />
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <SummaryCard
            title="Rata Ocupare"
            value={`${stats?.occupancyRate || 0}%`}
            icon={TrendingUp}
            color="warning"
            trend={{ value: 5, direction: 'up' }}
            subtitle="medie saptamanala"
          />
        </Grid>
      </Grid>

      <Paper sx={{ p: { xs: 2, md: 3 }, border: '1px solid', borderColor: 'divider', mb: 4 }}>
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: { xs: 'flex-start', md: 'center' },
            flexDirection: { xs: 'column', md: 'row' },
            gap: 2,
            mb: 3,
          }}
        >
          <Box>
            <Typography variant="h5" sx={{ fontWeight: 600 }}>
              Adauga club nou
            </Typography>
            <Typography color="text.secondary">
              Creeaza un club nou si configureaza terenurile lui dintr-un singur pas.
            </Typography>
          </Box>
          <Button variant="outlined" startIcon={<Add />} onClick={handleAddCourt}>
            Adauga teren
          </Button>
        </Box>

        <Stack spacing={3}>
          <Box>
            <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
              Date club
            </Typography>
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, md: 6 }}>
                <TextField
                  fullWidth
                  label="Nume club"
                  value={clubForm.name}
                  onChange={(event) => handleClubFieldChange('name', event.target.value)}
                />
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <TextField
                  fullWidth
                  label="Oras"
                  value={clubForm.city}
                  onChange={(event) => handleClubFieldChange('city', event.target.value)}
                />
              </Grid>
              <Grid size={{ xs: 12, md: 8 }}>
                <TextField
                  fullWidth
                  label="Adresa"
                  value={clubForm.address}
                  onChange={(event) => handleClubFieldChange('address', event.target.value)}
                />
              </Grid>
              <Grid size={{ xs: 12, md: 4 }}>
                <TextField
                  fullWidth
                  label="Pret de baza pe ora"
                  type="number"
                  value={clubForm.pricePerHour}
                  onChange={(event) => handleClubFieldChange('pricePerHour', event.target.value)}
                />
              </Grid>
              <Grid size={{ xs: 12 }}>
                <TextField
                  fullWidth
                  multiline
                  minRows={3}
                  label="Descriere"
                  value={clubForm.description}
                  onChange={(event) => handleClubFieldChange('description', event.target.value)}
                />
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <TextField
                  fullWidth
                  label="Facilitati"
                  placeholder="Parcare, Dus, Bar"
                  value={clubForm.facilities}
                  onChange={(event) => handleClubFieldChange('facilities', event.target.value)}
                  helperText="Separate prin virgula"
                />
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <TextField
                  fullWidth
                  label="URL imagine"
                  placeholder="https://..."
                  value={clubForm.imageUrl}
                  onChange={(event) => handleClubFieldChange('imageUrl', event.target.value)}
                />
              </Grid>
            </Grid>
          </Box>

          <Box>
            <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
              Terenuri
            </Typography>
            <Stack spacing={2}>
              {courts.map((court, index) => (
                <Paper key={`court-form-${index}`} variant="outlined" sx={{ p: 2, borderStyle: 'dashed' }}>
                  <Box
                    sx={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      mb: 2,
                    }}
                  >
                    <Typography sx={{ fontWeight: 600 }}>Teren {index + 1}</Typography>
                    <IconButton
                      color="error"
                      onClick={() => handleRemoveCourt(index)}
                      disabled={courts.length === 1}
                    >
                      <DeleteOutline />
                    </IconButton>
                  </Box>

                  <Grid container spacing={2}>
                    <Grid size={{ xs: 12, md: 4 }}>
                      <TextField
                        fullWidth
                        label="Nume teren"
                        value={court.name}
                        onChange={(event) => handleCourtFieldChange(index, 'name', event.target.value)}
                      />
                    </Grid>
                    <Grid size={{ xs: 12, md: 2 }}>
                      <TextField
                        select
                        fullWidth
                        label="Tip"
                        value={court.type}
                        onChange={(event) => handleCourtFieldChange(index, 'type', event.target.value)}
                      >
                        <MenuItem value="indoor">Indoor</MenuItem>
                        <MenuItem value="outdoor">Outdoor</MenuItem>
                      </TextField>
                    </Grid>
                    <Grid size={{ xs: 12, md: 3 }}>
                      <TextField
                        select
                        fullWidth
                        label="Suprafata"
                        value={court.surface}
                        onChange={(event) => handleCourtFieldChange(index, 'surface', event.target.value)}
                      >
                        <MenuItem value="glass">Glass</MenuItem>
                        <MenuItem value="synthetic">Synthetic</MenuItem>
                        <MenuItem value="grass">Grass</MenuItem>
                      </TextField>
                    </Grid>
                    <Grid size={{ xs: 12, md: 3 }}>
                      <TextField
                        fullWidth
                        type="number"
                        label="Pret pe ora"
                        value={court.pricePerHour}
                        onChange={(event) => handleCourtFieldChange(index, 'pricePerHour', event.target.value)}
                      />
                    </Grid>
                    <Grid size={{ xs: 12 }}>
                      <TextField
                        fullWidth
                        label="Feature-uri"
                        placeholder="Iluminare LED, Vestiar aproape, Premium"
                        value={court.features}
                        onChange={(event) => handleCourtFieldChange(index, 'features', event.target.value)}
                        helperText="Separate prin virgula"
                      />
                    </Grid>
                  </Grid>
                </Paper>
              ))}
            </Stack>
          </Box>

          <Alert severity="info">
            Clubul nou va aparea imediat in listarea de cluburi si in detalii, impreuna cu terenurile create aici.
          </Alert>

          <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
            <Button
              variant="contained"
              size="large"
              onClick={handleSubmit}
              disabled={createClubMutation.isPending}
            >
              {createClubMutation.isPending ? 'Se salveaza...' : 'Salveaza clubul'}
            </Button>
          </Box>
        </Stack>
      </Paper>

      <Box>
        <Typography variant="h5" sx={{ mb: 3, fontWeight: 600 }}>
          Activitate Recenta
        </Typography>
        <Paper sx={{ p: 3, border: '1px solid', borderColor: 'divider' }}>
          <Typography color="text.secondary">
            Poti administra rezervarile si veniturile din sectiunile dedicate din topbar.
          </Typography>
        </Paper>
      </Box>
    </Container>
  );
};
