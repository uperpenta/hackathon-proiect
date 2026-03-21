export type UserRole = 'user' | 'clubAdmin' | 'staff';

export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  role: UserRole;
  clubId?: string; // for clubAdmin and staff
}

export interface Club {
  id: string;
  name: string;
  city: string;
  address: string;
  description: string;
  imageUrl: string; // Changed from 'image' to 'imageUrl'
  rating: number;
  reviewCount: number;
  facilities: string[]; // Changed from 'amenities' to 'facilities'
  pricePerHour: number;
}

export interface Court {
  id: string;
  clubId: string;
  name: string;
  type: 'indoor' | 'outdoor';
  surface: 'glass' | 'synthetic' | 'grass'; // Made more specific
  available: boolean;
  pricePerHour?: number; // Added optional price
  features?: string[]; // Added optional features
}

export type BookingStatus = 'pending' | 'confirmed' | 'cancelled' | 'completed' | 'no-show' | 'in-progress'; // Added 'no-show'

export interface Booking {
  id: string;
  userId: string;
  courtId: string;
  clubId: string;
  courtName: string;
  clubName: string;
  startTime: Date; // Changed from string to Date
  endTime: Date; // Added endTime
  duration: number; // in minutes
  status: BookingStatus;
  totalPrice: number;
  paymentStatus: 'pending' | 'paid' | 'failed'; // Changed from isPaid to paymentStatus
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
  createdAt: Date; // Changed from 'date' string to 'createdAt' Date
  courtName?: string; // Added optional courtName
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
  courtId?: string; // Made optional
  price?: number; // Added optional price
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
