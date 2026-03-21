import type { AdminStats, RevenueData } from '../types';
import { getClubCount } from './clubs';

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const getAdminStats = async (_clubId?: string): Promise<AdminStats> => {
  await delay(400);
  
  return {
    totalBookings: 145,
    totalRevenue: 17400,
    activeBookings: 23,
    completedBookings: 98,
    totalClubs: getClubCount(),
    totalUsers: 342,
    occupancyRate: 78,
  };
};

export const getRevenue = async (_filters?: { startDate?: string; endDate?: string }): Promise<RevenueData[]> => {
  await delay(500);
  
  const data: RevenueData[] = [
    { date: '2026-03-15', revenue: 1200, bookings: 10 },
    { date: '2026-03-16', revenue: 1500, bookings: 12 },
    { date: '2026-03-17', revenue: 1800, bookings: 15 },
    { date: '2026-03-18', revenue: 2100, bookings: 18 },
    { date: '2026-03-19', revenue: 1900, bookings: 16 },
    { date: '2026-03-20', revenue: 2300, bookings: 19 },
    { date: '2026-03-21', revenue: 2200, bookings: 18 },
  ];
  
  return data;
};
