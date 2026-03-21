import { Container, Grid, Box, Button, Paper, Typography } from '@mui/material';
import { 
  PageHeader, 
  HeatMap, 
  TrendCard, 
  PredictionChart, 
  ComparisonChart 
} from '../components';
import { 
  useTrends, 
  useHeatMapData, 
  usePredictions 
} from '../hooks';
import { exportToCSV } from '../utils/exportUtils';
import DownloadIcon from '@mui/icons-material/Download';
import EventIcon from '@mui/icons-material/Event';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import PeopleIcon from '@mui/icons-material/People';
import PercentIcon from '@mui/icons-material/Percent';

export const AdvancedAnalytics = () => {
  const trends = useTrends();
  const heatMapData = useHeatMapData();
  const predictions = usePredictions();

  const comparisonData = [
    { label: 'Luni', current: 12, previous: 10 },
    { label: 'Marți', current: 15, previous: 13 },
    { label: 'Miercuri', current: 18, previous: 14 },
    { label: 'Joi', current: 20, previous: 16 },
    { label: 'Vineri', current: 25, previous: 22 },
    { label: 'Sâmbătă', current: 35, previous: 30 },
    { label: 'Duminică', current: 32, previous: 28 },
  ];

  const handleExportAnalytics = () => {
    const exportData = [
      { 
        metric: 'Trends Data',
        ...Object.fromEntries(trends.map(t => [t.label, `${t.current} (${t.change.toFixed(1)}%)`]))
      },
      {
        metric: 'Total Heat Map Events',
        count: heatMapData.reduce((sum, d) => sum + d.count, 0)
      }
    ];
    
    exportToCSV(exportData, 'analytics-advanced');
  };

  const trendIcons = {
    'Rezervări': <EventIcon />,
    'Venituri': <AttachMoneyIcon />,
    'Utilizatori Noi': <PeopleIcon />,
    'Rata Ocupare': <PercentIcon />
  };

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 4 }}>
        <PageHeader
          title="Analiză Avansată"
          subtitle="Insight-uri detaliate și predicții pentru performanța clubului"
        />
        <Button
          variant="outlined"
          startIcon={<DownloadIcon />}
          onClick={handleExportAnalytics}
        >
          Exportă Raport
        </Button>
      </Box>

      {/* Trend Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {trends.map((trend, idx) => (
          <Grid item xs={12} sm={6} md={3} key={trend.label}>
            <TrendCard
              label={trend.label}
              current={trend.current}
              previous={trend.previous}
              change={trend.change}
              format={
                trend.label === 'Venituri' ? 'currency' :
                trend.label === 'Rata Ocupare' ? 'percent' :
                'number'
              }
              icon={trendIcons[trend.label as keyof typeof trendIcons]}
            />
          </Grid>
        ))}
      </Grid>

      {/* Heat Map */}
      <Box sx={{ mb: 4 }}>
        <HeatMap data={heatMapData} />
      </Box>

      {/* Predictions & Comparison */}
      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <PredictionChart data={predictions} />
        </Grid>
        <Grid item xs={12} md={6}>
          <ComparisonChart 
            data={comparisonData}
            currentLabel="Săptămâna Curentă"
            previousLabel="Săptămâna Trecută"
          />
        </Grid>
      </Grid>

      {/* Insights Section */}
      <Paper sx={{ p: 3, mt: 4, bgcolor: 'primary.main', color: 'white' }}>
        <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
          💡 Insight-uri Cheie
        </Typography>
        <Grid container spacing={2} sx={{ mt: 1 }}>
          <Grid item xs={12} md={4}>
            <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>
              📈 Creștere Constantă
            </Typography>
            <Typography variant="caption" sx={{ opacity: 0.9 }}>
              Rezervările au crescut cu {trends[0]?.change.toFixed(1)}% față de perioada anterioară
            </Typography>
          </Grid>
          <Grid item xs={12} md={4}>
            <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>
              ⏰ Orele de Vârf
            </Typography>
            <Typography variant="caption" sx={{ opacity: 0.9 }}>
              Cele mai populare intervale sunt între 18:00 - 21:00
            </Typography>
          </Grid>
          <Grid item xs={12} md={4}>
            <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>
              🎯 Predicții Pozitive
            </Typography>
            <Typography variant="caption" sx={{ opacity: 0.9 }}>
              Se estimează o creștere de 15% în următoarele 7 zile
            </Typography>
          </Grid>
        </Grid>
      </Paper>
    </Container>
  );
};
