import { apiGet, apiPost } from '../lib/api-client';

export interface PriceCalculation {
  totalPrice: number;
  currency: string;
}

export interface PaymentIntentResponse {
  bookingId: number;
  totalPrice: number;
  paymentMethod?: string;
  currency?: string;
  message?: string;
  clientSecret?: string;
  joinCode?: string;
  shareAmount?: number;
  spotsLeft?: number;
}

export interface JoinResponse {
  clientSecret: string;
  bookingId: number;
  shareAmount: number;
  currency: string;
  spotsLeft: number;
}

export const checkAvailability = (params: {
  courtId: number;
  date: string;
  startHour: number;
  endHour: number;
}): Promise<{ available: boolean }> => {
  const query = new URLSearchParams({
    courtId: params.courtId.toString(),
    date: params.date,
    startHour: params.startHour.toString(),
    endHour: params.endHour.toString(),
  });
  return apiGet(`/payments/availability?${query}`);
};

export const calculatePrice = (params: {
  courtId: number;
  date: string;
  startHour: number;
  endHour: number;
}): Promise<PriceCalculation> => {
  const query = new URLSearchParams({
    courtId: params.courtId.toString(),
    date: params.date,
    startHour: params.startHour.toString(),
    endHour: params.endHour.toString(),
  });
  return apiGet(`/payments/calculate-price?${query}`);
};

export const createPaymentIntent = (params: {
  courtId: number;
  bookingDate: string;
  startHour: number;
  endHour: number;
  paymentMode?: 'full' | 'split';
  paymentMethod?: 'card' | 'cash';
}): Promise<PaymentIntentResponse> => apiPost('/payments/create-intent', params);

export interface JoinPreview {
  bookingId: number;
  bookingDate: string;
  startTime: string;
  endTime: string;
  totalPrice: number;
  shareAmount: number;
  currency: string;
  spotsLeft: number;
  court: {
    id: number;
    indoor: boolean;
    club: { id: number; name: string; city: string; address: string };
  };
}

export const previewJoinBooking = (code: string): Promise<JoinPreview> =>
  apiGet(`/payments/join/${code}`);

export const joinSplitBooking = (code: string): Promise<JoinResponse> =>
  apiPost(`/payments/join/${code}`);
