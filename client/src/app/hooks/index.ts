// Export all hooks
export { useClubs, useClub, useCreateClubWithCourts } from './useClubs';
export { useCourts, useCourt, useAvailability } from './useCourts';
export { 
  useBookings, 
  useBooking, 
  useCreateBooking, 
  useCancelBooking,
  useUpdateBookingStatus,
  useProcessPayment
} from './useBookings';
export { useReviews, useSubmitReview } from './useReviews';
export { useAdminStats, useRevenue } from './useAdminStats';
export { 
  useCreateGroupBooking, 
  useJoinGroup,
  useGroupBookingByCode
} from './useGroupBooking';
export { 
  useStaffActions,
  useCheckIn,
  useMarkComplete,
  useConfirmPayment,
  useUpdateStatus
} from './useStaffActions';

// PHASE 3 - Analytics
export { 
  useAnalytics,
  usePeakHours,
  useHeatMapData,
  useTrends,
  usePredictions
} from './useAnalytics';
