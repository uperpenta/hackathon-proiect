import { Container, Grid, Box, Button } from "@mui/material";
import {
  PageHeader,
  HeatMap,
  TrendCard,
  PredictionChart,
  ComparisonChart,
} from "../components";
import { useTrends, useHeatMapData, usePredictions } from "../hooks";
import { exportToCSV } from "../utils/exportUtils";
import DownloadIcon from "@mui/icons-material/Download";
import EventIcon from "@mui/icons-material/Event";
import AttachMoneyIcon from "@mui/icons-material/AttachMoney";
import PeopleIcon from "@mui/icons-material/People";
import PercentIcon from "@mui/icons-material/Percent";

export const AdvancedAnalytics = () => {
  const trends = useTrends();
  const heatMapData = useHeatMapData();
  const predictions = usePredictions();

  const comparisonData = [
    { label: "Luni", current: 12, previous: 10 },
    { label: "Marti", current: 15, previous: 13 },
    { label: "Miercuri", current: 18, previous: 14 },
    { label: "Joi", current: 20, previous: 16 },
    { label: "Vineri", current: 25, previous: 22 },
    { label: "Sambata", current: 35, previous: 30 },
    { label: "Duminica", current: 32, previous: 28 },
  ];

  const handleExportAnalytics = () => {
    const exportData = [
      {
        metric: "Trends Data",
        ...Object.fromEntries(
          trends.map((trend) => [
            trend.label,
            `${trend.current} (${trend.change.toFixed(1)}%)`,
          ]),
        ),
      },
      {
        metric: "Total Heat Map Events",
        count: heatMapData.reduce((sum, entry) => sum + entry.count, 0),
      },
    ];

    exportToCSV(exportData, "analytics-advanced");
  };

  const trendIcons = {
    Rezervari: <EventIcon />,
    Venituri: <AttachMoneyIcon />,
    "Utilizatori Noi": <PeopleIcon />,
    "Rata Ocupare": <PercentIcon />,
  };

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          mb: 4,
        }}
      >
        <PageHeader
          title="Analiza Avansata"
          subtitle="Insight-uri detaliate si predictii pentru performanta clubului"
        />
        <Button
          variant="outlined"
          startIcon={<DownloadIcon />}
          onClick={handleExportAnalytics}
        >
          Exporta raport
        </Button>
      </Box>

      <Grid container spacing={3} sx={{ mb: 4 }}>
        {trends.map((trend) => (
          <Grid size={{ xs: 12, sm: 6, md: 3 }} key={trend.label}>
            <TrendCard
              label={trend.label}
              current={trend.current}
              previous={trend.previous}
              change={trend.change}
              format={
                trend.label === "Venituri"
                  ? "currency"
                  : trend.label === "Rata Ocupare"
                    ? "percent"
                    : "number"
              }
              icon={trendIcons[trend.label as keyof typeof trendIcons]}
            />
          </Grid>
        ))}
      </Grid>

      <Box sx={{ mb: 4 }}>
        <HeatMap data={heatMapData} />
      </Box>

      <Grid container spacing={3}>
        <Grid size={{ xs: 12, md: 6 }}>
          <PredictionChart data={predictions} />
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <ComparisonChart
            data={comparisonData}
            currentLabel="Saptamana Curenta"
            previousLabel="Saptamana Trecuta"
          />
        </Grid>
      </Grid>
    </Container>
  );
};
