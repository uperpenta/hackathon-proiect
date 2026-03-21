import { 
  Box, 
  TextField, 
  MenuItem, 
  InputAdornment, 
  IconButton,
  Chip
} from '@mui/material';
import { Search, FilterList, Close } from '@mui/icons-material';
import { useState } from 'react';

export interface FilterValue {
  city?: string;
  type?: string;
  surface?: string;
  searchQuery?: string;
}

interface FilterBarProps {
  onFilterChange: (filters: FilterValue) => void;
  cities?: string[];
  showTypeFilter?: boolean;
  showSurfaceFilter?: boolean;
}

const courtTypes = [
  { value: '', label: 'Toate tipurile' },
  { value: 'indoor', label: 'Interior' },
  { value: 'outdoor', label: 'Exterior' },
];

const surfaceTypes = [
  { value: '', label: 'Toate suprafețele' },
  { value: 'glass', label: 'Sticlă' },
  { value: 'synthetic', label: 'Sintetic' },
  { value: 'grass', label: 'Gazon' },
];

export function FilterBar({ 
  onFilterChange, 
  cities = [],
  showTypeFilter = true,
  showSurfaceFilter = true 
}: FilterBarProps) {
  const [filters, setFilters] = useState<FilterValue>({
    city: '',
    type: '',
    surface: '',
    searchQuery: '',
  });

  const handleFilterChange = (key: keyof FilterValue, value: string) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
    onFilterChange(newFilters);
  };

  const clearFilters = () => {
    const emptyFilters: FilterValue = {
      city: '',
      type: '',
      surface: '',
      searchQuery: '',
    };
    setFilters(emptyFilters);
    onFilterChange(emptyFilters);
  };

  const activeFilterCount = Object.values(filters).filter(v => v !== '').length;

  return (
    <Box sx={{ mb: 4 }}>
      <Box className="flex flex-col md:flex-row gap-3">
        {/* Search */}
        <TextField
          placeholder="Caută cluburi..."
          size="small"
          value={filters.searchQuery}
          onChange={(e) => handleFilterChange('searchQuery', e.target.value)}
          sx={{ flex: 1, minWidth: 200 }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <Search />
              </InputAdornment>
            ),
            endAdornment: filters.searchQuery && (
              <InputAdornment position="end">
                <IconButton 
                  size="small" 
                  onClick={() => handleFilterChange('searchQuery', '')}
                >
                  <Close fontSize="small" />
                </IconButton>
              </InputAdornment>
            ),
          }}
        />

        {/* City Filter */}
        {cities.length > 0 && (
          <TextField
            select
            size="small"
            value={filters.city}
            onChange={(e) => handleFilterChange('city', e.target.value)}
            sx={{ minWidth: 150 }}
            label="Oraș"
          >
            <MenuItem value="">Toate orașele</MenuItem>
            {cities.map((city) => (
              <MenuItem key={city} value={city}>
                {city}
              </MenuItem>
            ))}
          </TextField>
        )}

        {/* Type Filter */}
        {showTypeFilter && (
          <TextField
            select
            size="small"
            value={filters.type}
            onChange={(e) => handleFilterChange('type', e.target.value)}
            sx={{ minWidth: 150 }}
            label="Tip teren"
          >
            {courtTypes.map((type) => (
              <MenuItem key={type.value} value={type.value}>
                {type.label}
              </MenuItem>
            ))}
          </TextField>
        )}

        {/* Surface Filter */}
        {showSurfaceFilter && (
          <TextField
            select
            size="small"
            value={filters.surface}
            onChange={(e) => handleFilterChange('surface', e.target.value)}
            sx={{ minWidth: 150 }}
            label="Suprafață"
          >
            {surfaceTypes.map((surface) => (
              <MenuItem key={surface.value} value={surface.value}>
                {surface.label}
              </MenuItem>
            ))}
          </TextField>
        )}
      </Box>

      {/* Active Filters */}
      {activeFilterCount > 0 && (
        <Box className="flex items-center gap-2 mt-3">
          <FilterList fontSize="small" color="action" />
          <Chip
            label={`${activeFilterCount} filtr${activeFilterCount === 1 ? 'u' : 'e'} active`}
            size="small"
            onDelete={clearFilters}
            color="primary"
            variant="outlined"
          />
        </Box>
      )}
    </Box>
  );
}
