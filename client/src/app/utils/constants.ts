/**
 * Application-wide constants and configurations
 */

// Booking configurations
export const BOOKING_CONFIG = {
  MIN_DURATION: 30, // minutes
  MAX_DURATION: 240, // minutes
  DURATION_STEP: 30, // minutes
  MIN_ADVANCE_BOOKING: 60, // minutes (1 hour in advance)
  MAX_ADVANCE_BOOKING: 30, // days
  DEFAULT_DURATION: 60, // minutes
  AVAILABLE_DURATIONS: [30, 60, 90, 120, 150, 180], // minutes
} as const;

// Group booking configurations
export const GROUP_CONFIG = {
  MIN_PARTICIPANTS: 2,
  MAX_PARTICIPANTS: 10,
  DEFAULT_PARTICIPANTS: 4,
  CODE_LENGTH: 6,
  CODE_EXPIRY_HOURS: 24,
} as const;

// Review configurations
export const REVIEW_CONFIG = {
  MIN_RATING: 1,
  MAX_RATING: 5,
  MIN_COMMENT_LENGTH: 10,
  MAX_COMMENT_LENGTH: 500,
} as const;

// Pricing configurations
export const PRICING_CONFIG = {
  MIN_PRICE_PER_HOUR: 50, // RON
  MAX_PRICE_PER_HOUR: 300, // RON
  DEFAULT_PRICE_PER_HOUR: 120, // RON
  CURRENCY: 'RON',
} as const;

// Court types
export const COURT_TYPES = {
  INDOOR: 'Indoor',
  OUTDOOR: 'Outdoor',
  COVERED: 'Acoperit',
} as const;

// Surface types
export const SURFACE_TYPES = {
  GLASS: 'Sticlă',
  CEMENT: 'Ciment',
  ARTIFICIAL_GRASS: 'Iarbă Artificială',
  SYNTHETIC: 'Sintetic',
} as const;

// Booking statuses
export const BOOKING_STATUS = {
  PENDING: 'pending',
  CONFIRMED: 'confirmed',
  IN_PROGRESS: 'in-progress',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
} as const;

// Payment statuses
export const PAYMENT_STATUS = {
  PENDING: 'pending',
  PAID: 'paid',
  REFUNDED: 'refunded',
  FAILED: 'failed',
} as const;

// User roles
export const USER_ROLES = {
  USER: 'user',
  CLUB_ADMIN: 'clubAdmin',
  STAFF: 'staff',
} as const;

// Working hours
export const WORKING_HOURS = {
  START_HOUR: 8, // 8:00 AM
  END_HOUR: 22, // 10:00 PM
  HOURS_IN_DAY: 14,
} as const;

// Days of week
export const DAYS_OF_WEEK = [
  'Luni',
  'Marți',
  'Miercuri',
  'Joi',
  'Vineri',
  'Sâmbătă',
  'Duminică',
] as const;

// Cities with padel clubs
export const ROMANIAN_CITIES = [
  'București',
  'Cluj-Napoca',
  'Timișoara',
  'Iași',
  'Constanța',
  'Craiova',
  'Brașov',
  'Galați',
  'Ploiești',
  'Oradea',
] as const;

// Facilities available at clubs
export const CLUB_FACILITIES = [
  'Parking',
  'Duș',
  'Vestiar',
  'Bar',
  'Restaurant',
  'Magazin Echipament',
  'WiFi',
  'AC',
  'Instructor',
  'Închiriere Echipament',
] as const;

// API mock delay range (ms)
export const API_DELAY = {
  MIN: 300,
  MAX: 600,
} as const;

// Query stale times (ms)
export const STALE_TIME = {
  SHORT: 1 * 60 * 1000, // 1 minute
  MEDIUM: 5 * 60 * 1000, // 5 minutes
  LONG: 15 * 60 * 1000, // 15 minutes
} as const;

// Pagination
export const PAGINATION = {
  DEFAULT_PAGE_SIZE: 10,
  PAGE_SIZE_OPTIONS: [5, 10, 20, 50],
} as const;

// Local storage keys
export const STORAGE_KEYS = {
  AUTH_TOKEN: 'quickcourt_auth_token',
  USER_DATA: 'quickcourt_user_data',
  THEME_MODE: 'quickcourt_theme_mode',
  LANGUAGE: 'quickcourt_language',
} as const;

// Date formats
export const DATE_FORMATS = {
  DISPLAY: 'dd MMM yyyy',
  INPUT: 'yyyy-MM-dd',
  DATETIME: 'dd MMM yyyy, HH:mm',
  TIME: 'HH:mm',
  FULL: 'EEEE, dd MMMM yyyy',
} as const;

// Breakpoints (matching MUI defaults)
export const BREAKPOINTS = {
  XS: 0,
  SM: 600,
  MD: 900,
  LG: 1200,
  XL: 1536,
} as const;

// Error messages
export const ERROR_MESSAGES = {
  NETWORK_ERROR: 'Eroare de conexiune. Te rugăm să încerci din nou.',
  UNAUTHORIZED: 'Nu ai permisiunea să accesezi această resursă.',
  NOT_FOUND: 'Resursa solicitată nu a fost găsită.',
  SERVER_ERROR: 'A apărut o eroare pe server. Te rugăm să încerci mai târziu.',
  VALIDATION_ERROR: 'Datele introduse nu sunt valide.',
  BOOKING_CONFLICT: 'Intervalul selectat nu mai este disponibil.',
  INVALID_GROUP_CODE: 'Codul de grup nu este valid sau a expirat.',
} as const;

// Success messages
export const SUCCESS_MESSAGES = {
  BOOKING_CREATED: 'Rezervarea a fost creată cu succes!',
  BOOKING_CANCELLED: 'Rezervarea a fost anulată cu succes.',
  REVIEW_SUBMITTED: 'Recenzia ta a fost trimisă cu succes!',
  PROFILE_UPDATED: 'Profilul tău a fost actualizat.',
  PAYMENT_CONFIRMED: 'Plata a fost confirmată cu succes.',
  GROUP_JOINED: 'Te-ai alăturat rezervării de grup cu succes!',
} as const;
