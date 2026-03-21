export type UserRole = 'user' | 'clubAdmin' | 'staff';

export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  role: UserRole;
  clubId?: string;
}

export interface Club {
  id: string;
  name: string;
  city: string;
  address: string;
  description?: string;
  imageUrl?: string;
  rating?: number;
  reviewCount?: number;
  pricePerHour?: number;
  latitude?: string;
  longitude?: string;
}

export interface Court {
  id: string;
  clubId: string;
  name: string;
  type: 'indoor' | 'outdoor';
  surface: 'glass' | 'synthetic' | 'grass';
  available: boolean;
  pricePerHour?: number;
  features?: string[];
}

export type BookingStatus =
  | 'pending'
  | 'confirmed'
  | 'cancelled'
  | 'completed'
  | 'no-show'
  | 'in-progress';

export interface Booking {
  id: string;
  userId: string;
  courtId: string;
  clubId: string;
  courtName: string;
  clubName: string;
  startTime: Date;
  endTime: Date;
  duration: number;
  status: BookingStatus;
  totalPrice: number;
  paymentStatus: 'pending' | 'paid' | 'failed';
  isGroupBooking: boolean;
  groupCode?: string;
}

export interface Payment {
  id: string;
  bookingId: string;
  amount: number;
  status: 'pending' | 'completed' | 'failed';
  method: string;
  timestamp: string;
}

export interface Review {
  id: string;
  clubId: string;
  userId: string;
  userName: string;
  rating: number;
  comment: string;
  createdAt: Date;
  courtName?: string;
}

export interface GroupBooking {
  id: string;
  code: string;
  bookingId: string;
  creatorId: string;
  maxParticipants: number;
  currentParticipants: number;
  participants: User[];
}

export interface TimeSlot {
  time: string;
  available: boolean;
  courtId?: string;
  price?: number;
}

export interface AdminStats {
  totalBookings: number;
  totalRevenue: number;
  activeBookings: number;
  completedBookings: number;
  totalClubs?: number;
  totalUsers?: number;
  occupancyRate?: number;
}

export interface RevenueData {
  date: string;
  revenue: number;
  bookings: number;
}
