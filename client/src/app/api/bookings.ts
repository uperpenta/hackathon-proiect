import { apiGet, apiPost } from '../lib/api-client';
import type { Booking, BookingStatus } from '../types';

export interface ApiBooking {
  id: number;
  courtId: number;
  createdByUserId: string;
  bookingDate: string;
  startTime: string;
  endTime: string;
  status: 'confirmed' | 'cancelled';
  paymentMode: 'full' | 'split';
  totalPrice: string;
  joinCode: string | null;
  createdAt: string;
  court: {
    id: number;
    indoor: boolean;
    club: {
      id: number;
      name: string;
      city: string;
      address: string;
    };
  };
  players: Array<{
    userId: string;
    paymentStatus: 'pending' | 'paid' | 'failed' | 'refunded';
    amount: string;
    paidAt: string | null;
  }>;
}

export function mapApiBookingToBooking(api: ApiBooking): Booking {
  const [startH, startM = 0] = api.startTime.split(':').map(Number);
  const [endH, endM = 0] = api.endTime.split(':').map(Number);
  const [year, month, day] = api.bookingDate.split('-').map(Number);

  const startTime = new Date(year, month - 1, day, startH, startM);
  const endTime = new Date(year, month - 1, day, endH, endM);
  const duration = (endTime.getTime() - startTime.getTime()) / 60000;

  const myPlayer = api.players[0];
  const paymentStatus =
    myPlayer?.paymentStatus === 'paid'
      ? 'paid'
      : api.status === 'confirmed' && api.paymentMode === 'full'
        ? 'paid'
        : 'pending';

  return {
    id: api.id.toString(),
    userId: api.createdByUserId,
    courtId: api.court.id.toString(),
    clubId: api.court.club.id.toString(),
    courtName: api.court.indoor ? 'Teren Indoor' : 'Teren Outdoor',
    clubName: api.court.club.name,
    startTime,
    endTime,
    duration,
    status: api.status as BookingStatus,
    totalPrice: parseFloat(api.totalPrice),
    paymentStatus,
    isGroupBooking: api.paymentMode === 'split',
    groupCode: api.joinCode || undefined,
  };
}

export const getMyBookings = (): Promise<ApiBooking[]> =>
  apiGet('/bookings/my');

export const getBookingById = (id: number | string): Promise<ApiBooking> =>
  apiGet(`/bookings/${id}`);

export const cancelBooking = (id: number | string): Promise<{ message: string }> =>
  apiPost(`/bookings/${id}/cancel`);

export const leaveBooking = (id: number | string): Promise<{ message: string }> =>
  apiPost(`/bookings/${id}/leave`);
