/**
 * Validation utilities for forms and user input
 */

export const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const validatePhoneNumber = (phone: string): boolean => {
  // Romanian phone number format: +40 XXX XXX XXX or 07XX XXX XXX
  const phoneRegex = /^(\+40|0)[0-9]{9}$/;
  return phoneRegex.test(phone.replace(/\s/g, ''));
};

export const validateBookingTime = (startTime: Date, endTime: Date): {
  isValid: boolean;
  error?: string;
} => {
  const now = new Date();
  
  if (startTime < now) {
    return {
      isValid: false,
      error: 'Ora de începere trebuie să fie în viitor'
    };
  }
  
  if (endTime <= startTime) {
    return {
      isValid: false,
      error: 'Ora de sfârșit trebuie să fie după ora de începere'
    };
  }
  
  const durationMinutes = (endTime.getTime() - startTime.getTime()) / (1000 * 60);
  
  if (durationMinutes % 30 !== 0) {
    return {
      isValid: false,
      error: 'Durata trebuie să fie în multipli de 30 minute'
    };
  }
  
  if (durationMinutes < 30) {
    return {
      isValid: false,
      error: 'Durata minimă este de 30 minute'
    };
  }
  
  if (durationMinutes > 240) {
    return {
      isValid: false,
      error: 'Durata maximă este de 4 ore'
    };
  }
  
  return { isValid: true };
};

export const validateGroupCode = (code: string): boolean => {
  // Group code should be 6 alphanumeric characters
  const codeRegex = /^[A-Z0-9]{6}$/;
  return codeRegex.test(code);
};

export const validateRating = (rating: number): boolean => {
  return rating >= 1 && rating <= 5;
};

export const validateMaxParticipants = (count: number): {
  isValid: boolean;
  error?: string;
} => {
  if (count < 2) {
    return {
      isValid: false,
      error: 'Numărul minim de participanți este 2'
    };
  }
  
  if (count > 10) {
    return {
      isValid: false,
      error: 'Numărul maxim de participanți este 10'
    };
  }
  
  return { isValid: true };
};

export const validatePrice = (price: number): boolean => {
  return price > 0 && price <= 1000;
};

export const sanitizeInput = (input: string): string => {
  // Remove potentially dangerous characters
  return input
    .trim()
    .replace(/<script[^>]*>.*?<\/script>/gi, '')
    .replace(/<[^>]+>/g, '');
};

export const formatPhoneNumber = (phone: string): string => {
  // Format to: +40 XXX XXX XXX
  const cleaned = phone.replace(/\D/g, '');
  
  if (cleaned.startsWith('40')) {
    return `+${cleaned.slice(0, 2)} ${cleaned.slice(2, 5)} ${cleaned.slice(5, 8)} ${cleaned.slice(8)}`;
  }
  
  if (cleaned.startsWith('0')) {
    return `+40 ${cleaned.slice(1, 4)} ${cleaned.slice(4, 7)} ${cleaned.slice(7)}`;
  }
  
  return phone;
};
