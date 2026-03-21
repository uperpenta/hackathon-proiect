import type { Payment } from '../types';

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const mockPay = async (bookingId: string, amount: number): Promise<Payment> => {
  await delay(600);
  
  const payment: Payment = {
    id: `payment-${Date.now()}`,
    bookingId,
    amount,
    status: 'completed',
    method: 'card',
    timestamp: new Date().toISOString(),
  };
  
  return payment;
};

export const markAsPaid = async (_bookingId: string): Promise<void> => {
  await delay(300);
  // In real app, this would update the booking's isPaid flag
};
