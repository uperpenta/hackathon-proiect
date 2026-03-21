import React, { useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Chip,
  Collapse,
  Container,
  Divider,
  Grid,
  IconButton,
  MenuItem,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';
import {
  Add,
  AttachMoney,
  CalendarMonth,
  CheckCircle,
  DeleteOutline,
  ExpandLess,
  ExpandMore,
  SportsScore,
  Park,
  Store,
} from '@mui/icons-material';
import { toast } from 'sonner';
import { LoadingState, PageHeader, SummaryCard } from '../components';
import { useAdminStats, useCreateClubWithCourts, useAdminClubs, usePricingRules, useAddPricingRule, useDeletePricingRule } from '../hooks';
import type { ApiClub } from '../api/clubs';

const DAY_NAMES = ['Duminică', 'Luni', 'Marți', 'Miercuri', 'Joi', 'Vineri', 'Sâmbătă'];
const HOURS = Array.from({ length: 24 }, (_, i) => i);

interface PricingRuleFormState {
  dayOfTheWeek: number;
  startHour: number;
  endHour: number;
  pricePerHour: string;
}

const emptyRule = (): PricingRuleFormState => ({
  dayOfTheWeek: 1,
  startHour: 8,
  endHour: 22,
  pricePerHour: '',
});

function ClubPricingPanel({ club }: { club: ApiClub }) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<PricingRuleFormState>(emptyRule());
  const { data: rules = [], isLoading } = usePricingRules(club.id);
  const addRule = useAddPricingRule(club.id);
  const deleteRule = useDeletePricingRule(club.id);

  const handleAdd = () => {
    if (!form.pricePerHour || form.endHour <= form.startHour) {
      toast.error('Completeaza toate câmpurile corect (ora sfârșit > ora început)');
      return;
    }
    addRule.mutate(
      { ...form, pricePerHour: form.pricePerHour },
      {
        onSuccess: () => { toast.success('Regulă adăugată'); setForm(emptyRule()); },
        onError: () => toast.error('Eroare la adăugarea regulii'),
      },
    );
  };

  const handleDelete = (ruleId: number) => {
    deleteRule.mutate(ruleId, {
      onSuccess: () => toast.success('Regulă ștearsă'),
      onError: () => toast.error('Eroare la ștergerea regulii'),
    });
  };

  return (
    <Box sx={{ mt: 2 }}>
      <Button
        size="small"
        startIcon={open ? <ExpandLess /> : <ExpandMore />}
        onClick={() => setOpen((v) => !v)}
        sx={{ textTransform: 'none' }}
      >
        Prețuri dinamice ({rules.length} reguli)
      </Button>

      <Collapse in={open}>
        <Box sx={{ mt: 2 }}>
          {/* Existing rules table */}
          {!isLoading && rules.length > 0 && (
            <Table size="small" sx={{ mb: 2 }}>
              <TableHead>
                <TableRow>
                  <TableCell>Zi</TableCell>
                  <TableCell>Interval</TableCell>
                  <TableCell>Preț/oră</TableCell>
                  <TableCell />
                </TableRow>
              </TableHead>
              <TableBody>
                {rules.map((rule) => (
                  <TableRow key={rule.id}>
                    <TableCell>{DAY_NAMES[rule.dayOfTheWeek]}</TableCell>
                    <TableCell>
                      {String(rule.startHour).padStart(2, '0')}:00 – {String(rule.endHour).padStart(2, '0')}:00
                    </TableCell>
                    <TableCell>{parseFloat(rule.pricePerHour).toFixed(0)} RON</TableCell>
                    <TableCell align="right">
                      <IconButton size="small" color="error" onClick={() => handleDelete(rule.id)} disabled={deleteRule.isPending}>
                        <DeleteOutline fontSize="small" />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
          {!isLoading && rules.length === 0 && (
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Nicio regulă de preț. Se folosește prețul de bază ({parseFloat(club.basePricePerHour).toFixed(0)} RON/h).
            </Typography>
          )}

          {/* Add rule form */}
          <Typography variant="subtitle2" sx={{ mb: 1 }}>Adaugă regulă</Typography>
          <Grid container spacing={1.5} alignItems="flex-end">
            <Grid size={{ xs: 12, sm: 3 }}>
              <TextField
                select fullWidth size="small" label="Zi"
                value={form.dayOfTheWeek}
                onChange={(e) => setForm((f) => ({ ...f, dayOfTheWeek: Number(e.target.value) }))}
              >
                {DAY_NAMES.map((name, i) => (
                  <MenuItem key={i} value={i}>{name}</MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid size={{ xs: 6, sm: 2 }}>
              <TextField
                select fullWidth size="small" label="De la"
                value={form.startHour}
                onChange={(e) => setForm((f) => ({ ...f, startHour: Number(e.target.value) }))}
              >
                {HOURS.map((h) => (
                  <MenuItem key={h} value={h}>{String(h).padStart(2, '0')}:00</MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid size={{ xs: 6, sm: 2 }}>
              <TextField
                select fullWidth size="small" label="Până la"
                value={form.endHour}
                onChange={(e) => setForm((f) => ({ ...f, endHour: Number(e.target.value) }))}
              >
                {HOURS.filter((h) => h > form.startHour).map((h) => (
                  <MenuItem key={h} value={h}>{String(h).padStart(2, '0')}:00</MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid size={{ xs: 8, sm: 3 }}>
              <TextField
                fullWidth size="small" label="Preț/oră (RON)" type="number"
                value={form.pricePerHour}
                onChange={(e) => setForm((f) => ({ ...f, pricePerHour: e.target.value }))}
              />
            </Grid>
            <Grid size={{ xs: 4, sm: 2 }}>
              <Button
                fullWidth variant="contained" size="small"
                onClick={handleAdd}
                disabled={addRule.isPending}
                startIcon={<Add />}
              >
                Adaugă
              </Button>
            </Grid>
          </Grid>
        </Box>
      </Collapse>
    </Box>
  );
}

interface CourtFormState {
  indoor: boolean;
}

interface ClubFormState {
  name: string;
  city: string;
  address: string;
  description: string;
  basePricePerHour: string;
  latitude: string;
  longitude: string;
}

const emptyCourt = (): CourtFormState => ({ indoor: false });

const emptyClub: ClubFormState = {
  name: '',
  city: '',
  address: '',
  description: '',
  basePricePerHour: '',
  latitude: '',
  longitude: '',
};

export const AdminDashboard: React.FC = () => {
  const { data: stats, isLoading: statsLoading } = useAdminStats();
  const { data: adminClubs, isLoading: clubsLoading } = useAdminClubs();
  const createClubMutation = useCreateClubWithCourts();
  const [clubForm, setClubForm] = useState<ClubFormState>(emptyClub);
  const [courts, setCourts] = useState<CourtFormState[]>([emptyCourt()]);

  const handleClubFieldChange = (field: keyof ClubFormState, value: string) => {
    setClubForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleAddCourt = () => setCourts((prev) => [...prev, emptyCourt()]);

  const handleRemoveCourt = (index: number) => {
    setCourts((prev) =>
      prev.length === 1 ? prev : prev.filter((_, i) => i !== index),
    );
  };

  const handleToggleIndoor = (index: number) => {
    setCourts((prev) =>
      prev.map((c, i) => (i === index ? { ...c, indoor: !c.indoor } : c)),
    );
  };

  const handleSubmit = () => {
    if (
      !clubForm.name.trim() ||
      !clubForm.city.trim() ||
      !clubForm.address.trim() ||
      !clubForm.basePricePerHour.trim()
    ) {
      toast.error('Completeaza toate campurile obligatorii');
      return;
    }

    createClubMutation.mutate(
      {
        club: {
          name: clubForm.name.trim(),
          city: clubForm.city.trim(),
          address: clubForm.address.trim(),
          description: clubForm.description.trim() || undefined,
          basePricePerHour: clubForm.basePricePerHour.trim(),
          latitude: clubForm.latitude.trim() || undefined,
          longitude: clubForm.longitude.trim() || undefined,
        },
        courts,
      },
      {
        onSuccess: (result) => {
          toast.success(`Clubul "${result.club.name}" a fost creat cu succes`);
          setClubForm(emptyClub);
          setCourts([emptyCourt()]);
        },
        onError: (err: Error) => {
          toast.error(err.message || 'Nu am reusit sa creez clubul');
        },
      },
    );
  };

  if (statsLoading || clubsLoading) {
    return <LoadingState message="Se incarca dashboard-ul..." />;
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <PageHeader
        title="Dashboard Admin"
        subtitle="Privire de ansamblu si administrare cluburi"
      />

      {/* Stats */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <SummaryCard
            title="Rezervari Azi"
            value={stats?.totalBookings ?? 0}
            icon={CalendarMonth}
            color="primary"
            subtitle="din cluburile tale"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <SummaryCard
            title="Venituri Azi"
            value={`${(stats?.totalRevenue ?? 0).toFixed(0)} RON`}
            icon={AttachMoney}
            color="success"
            subtitle="din toate cluburile"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <SummaryCard
            title="Cluburi Active"
            value={stats?.totalClubs ?? 0}
            icon={Store}
            color="info"
            subtitle="administrate de tine"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <SummaryCard
            title="Terenuri Totale"
            value={stats?.completedBookings ?? 0}
            icon={CheckCircle}
            color="warning"
            subtitle="in toate cluburile"
          />
        </Grid>
      </Grid>

      {/* Existing clubs */}
      {adminClubs && adminClubs.length > 0 && (
        <Box sx={{ mb: 4 }}>
          <Typography variant="h5" sx={{ mb: 2, fontWeight: 600 }}>
            Cluburile Tale
          </Typography>
          <Stack spacing={2}>
            {adminClubs.map((club) => (
              <Paper
                key={club.id}
                sx={{ p: 3, border: '1px solid', borderColor: 'divider' }}
              >
                <Box
                  sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    flexWrap: 'wrap',
                    gap: 1,
                  }}
                >
                  <Box>
                    <Typography variant="h6" sx={{ fontWeight: 600 }}>
                      {club.name}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {club.city} · {club.address}
                    </Typography>
                    {club.description && (
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{ mt: 0.5 }}
                      >
                        {club.description}
                      </Typography>
                    )}
                  </Box>
                  <Typography
                    variant="h6"
                    color="primary"
                    sx={{ fontWeight: 700 }}
                  >
                    {parseFloat(club.basePricePerHour).toFixed(0)} RON/h
                  </Typography>
                </Box>

                {club.courts && club.courts.length > 0 && (
                  <>
                    <Divider sx={{ my: 2 }} />
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                      {club.courts.map((court) => (
                        <Chip
                          key={court.id}
                          icon={court.indoor ? <SportsScore /> : <Park />}
                          label={court.indoor ? 'Indoor' : 'Outdoor'}
                          size="small"
                          variant="outlined"
                        />
                      ))}
                    </Box>
                  </>
                )}
                <Divider sx={{ my: 2 }} />
                <ClubPricingPanel club={club} />
              </Paper>
            ))}
          </Stack>
        </Box>
      )}

      {/* Create club form */}
      <Paper
        sx={{ p: { xs: 2, md: 3 }, border: '1px solid', borderColor: 'divider' }}
      >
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
              Creeaza un club nou si adauga terenurile lui.
            </Typography>
          </Box>
          <Button variant="outlined" startIcon={<Add />} onClick={handleAddCourt}>
            Adauga teren
          </Button>
        </Box>

        <Stack spacing={3}>
          {/* Club fields */}
          <Box>
            <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
              Date club
            </Typography>
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, md: 6 }}>
                <TextField
                  fullWidth
                  required
                  label="Nume club"
                  value={clubForm.name}
                  onChange={(e) => handleClubFieldChange('name', e.target.value)}
                />
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <TextField
                  fullWidth
                  required
                  label="Oras"
                  value={clubForm.city}
                  onChange={(e) => handleClubFieldChange('city', e.target.value)}
                />
              </Grid>
              <Grid size={{ xs: 12, md: 8 }}>
                <TextField
                  fullWidth
                  required
                  label="Adresa"
                  value={clubForm.address}
                  onChange={(e) =>
                    handleClubFieldChange('address', e.target.value)
                  }
                />
              </Grid>
              <Grid size={{ xs: 12, md: 4 }}>
                <TextField
                  fullWidth
                  required
                  label="Pret de baza pe ora (RON)"
                  type="number"
                  value={clubForm.basePricePerHour}
                  onChange={(e) =>
                    handleClubFieldChange('basePricePerHour', e.target.value)
                  }
                />
              </Grid>
              <Grid size={{ xs: 12 }}>
                <TextField
                  fullWidth
                  multiline
                  minRows={2}
                  label="Descriere (optional)"
                  value={clubForm.description}
                  onChange={(e) =>
                    handleClubFieldChange('description', e.target.value)
                  }
                />
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <TextField
                  fullWidth
                  label="Latitudine (optional)"
                  placeholder="44.4268"
                  value={clubForm.latitude}
                  onChange={(e) =>
                    handleClubFieldChange('latitude', e.target.value)
                  }
                />
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <TextField
                  fullWidth
                  label="Longitudine (optional)"
                  placeholder="26.1025"
                  value={clubForm.longitude}
                  onChange={(e) =>
                    handleClubFieldChange('longitude', e.target.value)
                  }
                />
              </Grid>
            </Grid>
          </Box>

          {/* Courts */}
          <Box>
            <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
              Terenuri ({courts.length})
            </Typography>
            <Stack spacing={2}>
              {courts.map((court, index) => (
                <Paper
                  key={index}
                  variant="outlined"
                  sx={{ p: 2, borderStyle: 'dashed' }}
                >
                  <Box
                    sx={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                    }}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      <Typography sx={{ fontWeight: 600 }}>
                        Teren {index + 1}
                      </Typography>
                      <Box sx={{ display: 'flex', gap: 1 }}>
                        <Chip
                          icon={<SportsScore />}
                          label="Indoor"
                          clickable
                          color={court.indoor ? 'primary' : 'default'}
                          variant={court.indoor ? 'filled' : 'outlined'}
                          onClick={() => handleToggleIndoor(index)}
                        />
                        <Chip
                          icon={<Park />}
                          label="Outdoor"
                          clickable
                          color={!court.indoor ? 'primary' : 'default'}
                          variant={!court.indoor ? 'filled' : 'outlined'}
                          onClick={() => handleToggleIndoor(index)}
                        />
                      </Box>
                    </Box>
                    <IconButton
                      color="error"
                      onClick={() => handleRemoveCourt(index)}
                      disabled={courts.length === 1}
                    >
                      <DeleteOutline />
                    </IconButton>
                  </Box>
                </Paper>
              ))}
            </Stack>
          </Box>

          <Alert severity="info">
            Preturile per teren pot fi configurate prin reguli de pret dupa
            crearea clubului.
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
    </Container>
  );
};
