import type { GroupBooking, Booking } from '../types';
import { createBooking } from './bookings';

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

let mockGroupBookings: GroupBooking[] = [];

interface CreateGroupBookingParams {
  bookingData: Omit<Booking, 'id' | 'groupCode'>;
  maxParticipants: number;
}

export const createGroupBooking = async (
  params: CreateGroupBookingParams
): Promise<GroupBooking> => {
  await delay(500);
  
  const code = `GRP${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
  
  // Create the booking first with the group code
  const booking = await createBooking({
    ...params.bookingData,
    groupCode: code,
  });
  
  const groupBooking: GroupBooking = {
    id: `group-${Date.now()}`,
    code,
    bookingId: booking.id,
    creatorId: params.bookingData.userId,
    maxParticipants: params.maxParticipants,
    currentParticipants: 1,
    participants: [],
  };
  
  mockGroupBookings.push(groupBooking);
  return groupBooking;
};

export const joinByCode = async (code: string, _userId: string): Promise<GroupBooking> => {
  await delay(400);
  
  const group = mockGroupBookings.find(g => g.code === code);
  if (!group) {
    throw new Error('Group booking not found');
  }
  
  if (group.currentParticipants >= group.maxParticipants) {
    throw new Error('Group booking is full');
  }
  
  group.currentParticipants += 1;
  
  return group;
};

export const getGroupBooking = async (code: string): Promise<GroupBooking> => {
  await delay(300);
  
  const group = mockGroupBookings.find(g => g.code === code);
  if (!group) {
    throw new Error('Group booking not found');
  }
  
  return group;
};