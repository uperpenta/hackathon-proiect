import { useQuery } from '@tanstack/react-query';
import { getAdminStats, getRevenue } from '../api/stats';

export function useAdminStats() {
  return useQuery({
    queryKey: ['adminStats'],
    queryFn: () => getAdminStats(),
  });
}

export function useRevenue(filters?: { startDate?: string; endDate?: string }) {
  return useQuery({
    queryKey: ['revenue', filters],
    queryFn: () => getRevenue(filters),
  });
}
