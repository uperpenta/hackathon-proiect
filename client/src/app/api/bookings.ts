import type { Booking } from '../types';

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

let mockBookings: Booking[] = [
  {
    id: 'booking-1',
    userId: '1',
    courtId: 'court-1',
    clubId: 'club-1',
    courtName: 'Teren 1',
    clubName: 'Padel Arena București',
    startTime: new Date('2026-03-25T18:00:00'),
    endTime: new Date('2026-03-25T19:00:00'),
    duration: 60,
    status: 'confirmed',
    totalPrice: 120,
    paymentStatus: 'paid',
    isGroupBooking: false,
  },
  {
    id: 'booking-2',
    userId: '1',
    courtId: 'court-4',
    clubId: 'club-2',
    courtName: 'Teren A',
    clubName: 'Sport Club Padel',
    startTime: new Date('2026-03-22T10:00:00'),
    endTime: new Date('2026-03-22T11:30:00'),
    duration: 90,
    status: 'completed',
    totalPrice: 150,
    paymentStatus: 'paid',
    isGroupBooking: true,
    groupCode: 'GRP123',
  },
  // Today's bookings for staff dashboard
  {
    id: 'booking-today-1',
    userId: '2',
    courtId: 'court-1',
    clubId: 'club-1',
    courtName: 'Teren 1',
    clubName: 'Padel Arena București',
    startTime: new Date('2026-03-21T10:00:00'),
    endTime: new Date('2026-03-21T11:00:00'),
    duration: 60,
    status: 'confirmed',
    totalPrice: 120,
    paymentStatus: 'paid',
    isGroupBooking: false,
  },
  {
    id: 'booking-today-2',
    userId: '3',
    courtId: 'court-2',
    clubId: 'club-1',
    courtName: 'Teren 2',
    clubName: 'Padel Arena București',
    startTime: new Date('2026-03-21T14:00:00'),
    endTime: new Date('2026-03-21T15:30:00'),
    duration: 90,
    status: 'pending',
    totalPrice: 150,
    paymentStatus: 'pending',
    isGroupBooking: false,
  },
  {
    id: 'booking-today-3',
    userId: '4',
    courtId: 'court-3',
    clubId: 'club-1',
    courtName: 'Teren 3',
    clubName: 'Padel Arena București',
    startTime: new Date('2026-03-21T16:00:00'),
    endTime: new Date('2026-03-21T17:00:00'),
    duration: 60,
    status: 'confirmed',
    totalPrice: 120,
    paymentStatus: 'paid',
    isGroupBooking: true,
    groupCode: 'GRP456',
  },
  {
    id: 'booking-today-4',
    userId: '5',
    courtId: 'court-1',
    clubId: 'club-1',
    courtName: 'Teren 1',
    clubName: 'Padel Arena București',
    startTime: new Date('2026-03-21T08:00:00'),
    endTime: new Date('2026-03-21T09:00:00'),
    duration: 60,
    status: 'completed',
    totalPrice: 120,
    paymentStatus: 'paid',
    isGroupBooking: false,
  },
];

export const getBookings = async (userId?: string): Promise<Booking[]> => {
  await delay(400);
  if (userId) {
    return mockBookings.filter(b => b.userId === userId);
  }
  return [...mockBookings];
};

export const getBookingById = async (id: string): Promise<Booking> => {
  await delay(300);
  const booking = mockBookings.find(b => b.id === id);
  if (!booking) {
    throw new Error('Booking not found');
  }
  return booking;
};

export const createBooking = async (data: Omit<Booking, 'id'>): Promise<Booking> => {
  await delay(500);
  
  const newBooking: Booking = {
    ...data,
    id: `booking-${Date.now()}`,
  };
  
  mockBookings.push(newBooking);
  return newBooking;
};

export const cancelBooking = async (id: string): Promise<void> => {
  await delay(400);
  
  const index = mockBookings.findIndex(b => b.id === id);
  if (index !== -1) {
    mockBookings[index].status = 'cancelled';
  }
};

export const updateBookingStatus = async (id: string, status: Booking['status']): Promise<void> => {
  await delay(300);
  
  const index = mockBookings.findIndex(b => b.id === id);
  if (index !== -1) {
    mockBookings[index].status = status;
  }
};