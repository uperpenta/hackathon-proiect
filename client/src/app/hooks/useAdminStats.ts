import { useQuery } from '@tanstack/react-query';
import { getAdminClubs } from '../api/clubs';
import { getClubStats } from '../api/stats';
import { getRevenue } from '../api/stats';

export function useAdminStats() {
  return useQuery({
    queryKey: ['adminStats'],
    queryFn: async () => {
      const clubs = await getAdminClubs();

      if (clubs.length === 0) {
        return {
          totalBookings: 0,
          totalRevenue: 0,
          activeBookings: 0,
          completedBookings: 0,
          totalClubs: 0,
          totalUsers: 0,
          occupancyRate: 0,
        };
      }

      const statsResults = await Promise.allSettled(
        clubs.map((club) => getClubStats(club.id)),
      );

      const totalCourts = clubs.reduce(
        (sum, club) => sum + (club.courts?.length || 0),
        0,
      );
      const totalBookingsToday = statsResults.reduce(
        (sum, r) =>
          r.status === 'fulfilled' ? sum + r.value.bookingsToday : sum,
        0,
      );
      const totalRevenue = statsResults.reduce(
        (sum, r) =>
          r.status === 'fulfilled'
            ? sum + parseFloat(r.value.revenueToday)
            : sum,
        0,
      );

      return {
        totalBookings: totalBookingsToday,
        totalRevenue,
        activeBookings: totalBookingsToday,
        completedBookings: totalCourts,
        totalClubs: clubs.length,
        totalUsers: 0,
        occupancyRate: 0,
      };
    },
  });
}

export function useRevenue(filters?: { startDate?: string; endDate?: string }) {
  return useQuery({
    queryKey: ['revenue', filters],
    queryFn: () => getRevenue(filters),
  });
}
