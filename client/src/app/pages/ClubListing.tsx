import { useState, useMemo } from 'react';
import { Container, Grid, Box } from '@mui/material';
import { 
  PageHeader, 
  FilterBar, 
  ClubCard, 
  LoadingState, 
  EmptyState,
  SkeletonCard,
  AnimatedCard,
  type FilterValue
} from '../components';
import { useClubs } from '../hooks';

export const ClubListing = () => {
  const [filters, setFilters] = useState<FilterValue>({});

  const { data: clubs, isLoading } = useClubs(
    filters.city ? { city: filters.city } : undefined
  );

  // Get unique cities for filter
  const cities = useMemo(() => {
    if (!clubs) return [];
    return Array.from(new Set(clubs.map(club => club.city))).sort();
  }, [clubs]);

  // Apply client-side filters
  const filteredClubs = useMemo(() => {
    if (!clubs) return [];
    
    return clubs.filter(club => {
      // Search query filter
      if (filters.searchQuery) {
        const query = filters.searchQuery.toLowerCase();
        const matchesName = club.name.toLowerCase().includes(query);
        const matchesCity = club.city.toLowerCase().includes(query);
        const matchesDescription = club.description.toLowerCase().includes(query);
        
        if (!matchesName && !matchesCity && !matchesDescription) {
          return false;
        }
      }
      
      return true;
    });
  }, [clubs, filters]);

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
        <Grid container spacing={3}>
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Grid item xs={12} sm={6} md={4} key={i}>
              <SkeletonCard variant="club" />
            </Grid>
          ))}
        </Grid>
      ) : filteredClubs.length === 0 ? (
        <EmptyState
          icon="search"
          title="Nu am găsit niciun club"
          message="Încearcă să ajustezi filtrele de căutare"
        />
      ) : (
        <Grid container spacing={3}>
          {filteredClubs.map((club, idx) => (
            <Grid item xs={12} sm={6} md={4} key={club.id}>
              <AnimatedCard delay={idx * 0.1}>
                <ClubCard club={club} />
              </AnimatedCard>
            </Grid>
          ))}
        </Grid>
      )}
    </Container>
  );
};