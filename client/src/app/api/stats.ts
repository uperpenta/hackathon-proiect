import { apiGet } from '../lib/api-client';
import { getAdminClubs } from './clubs';

export interface ApiClubStats {
  courts: number;
  bookingsToday: number;
  revenueToday: string;
}

export const getClubStats = (clubId: number): Promise<ApiClubStats> =>
  apiGet(`/admin/clubs/${clubId}/stats`);

export const getAdminStats = async () => {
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
    (sum, r) => (r.status === 'fulfilled' ? sum + r.value.bookingsToday : sum),
    0,
  );
  const totalRevenue = statsResults.reduce(
    (sum, r) =>
      r.status === 'fulfilled' ? sum + parseFloat(r.value.revenueToday) : sum,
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
};

export const getRevenue = (filters?: { startDate?: string; endDate?: string }): Promise<{ date: string; revenue: number; bookings: number }[]> => {
  const params = new URLSearchParams();
  if (filters?.startDate) params.set('startDate', filters.startDate);
  if (filters?.endDate) params.set('endDate', filters.endDate);
  const query = params.toString();
  return apiGet(`/payments/stripe-revenue${query ? `?${query}` : ''}`);
};
