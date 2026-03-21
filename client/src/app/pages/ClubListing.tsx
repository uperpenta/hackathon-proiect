import { useState, useMemo } from "react";
import { Container, Box } from "@mui/material";
import {
  PageHeader,
  FilterBar,
  ClubCard,
  LoadingState,
  EmptyState,
  AnimatedCard,
  type FilterValue,
} from "../components";
import { useClubs } from "../hooks";

export const ClubListing = () => {
  const [filters, setFilters] = useState<FilterValue>({});

  const { data: clubs, isLoading } = useClubs(
    filters.city ? { city: filters.city } : undefined,
  );

  const cities = useMemo(() => {
    if (!clubs) return [];
    return Array.from(new Set(clubs.map((club) => club.city))).sort();
  }, [clubs]);

  const filteredClubs = useMemo(() => {
    if (!clubs) return [];
    return clubs.filter((club) => {
      if (filters.searchQuery) {
        const query = filters.searchQuery.toLowerCase();
        const matchesName = club.name.toLowerCase().includes(query);
        const matchesCity = club.city.toLowerCase().includes(query);
        const matchesDescription = (club.description ?? '')
          .toLowerCase()
          .includes(query);
        if (!matchesName && !matchesCity && !matchesDescription) return false;
      }
      return true;
    });
  }, [clubs, filters]);

  const ClubGrid = () => (
    <Box
      sx={{
        display: "flex",
        flexWrap: "wrap",
        gap: 3,
      }}
    >
      {filteredClubs.map((club, idx) => (
        <Box
          key={club.id}
          sx={{
            flex: "1 1 calc(25% - 18px)",
            minWidth: {
              xs: "100%",
              sm: "calc(50% - 12px)",
              md: "calc(25% - 18px)",
            },
            maxWidth: {
              xs: "100%",
              sm: "calc(50% - 12px)",
              md: "calc(25% - 18px)",
            },
            display: "flex",
          }}
        >
          <AnimatedCard
            delay={idx * 0.1}
            style={{ height: "100%", width: "100%" }}
          >
            <ClubCard club={club} />
          </AnimatedCard>
        </Box>
      ))}
    </Box>
  );

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <PageHeader
        title="Cluburi de Padel"
        subtitle="Descoperă cele mai bune cluburi de padel din România"
      />

      <FilterBar
        onFilterChange={setFilters}
        cities={cities}
        showTypeFilter={false}
        showSurfaceFilter={false}
      />

      {isLoading ? (
        <LoadingState message="Se încarcă cluburile..." />
      ) : filteredClubs.length === 0 ? (
        <EmptyState
          icon="search"
          title="Nu am găsit niciun club"
          message="Încearcă să ajustezi filtrele de căutare"
        />
      ) : (
        <ClubGrid />
      )}
    </Container>
  );
};
