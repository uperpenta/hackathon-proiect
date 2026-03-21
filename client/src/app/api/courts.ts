import type { Court, TimeSlot } from '../types';

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const createId = (prefix: string) => `${prefix}-${Date.now()}-${Math.floor(Math.random() * 10000)}`;

export interface CreateCourtInput {
  name: string;
  type: 'indoor' | 'outdoor';
  surface: 'glass' | 'synthetic' | 'grass';
  pricePerHour: number;
  features: string[];
}

const mockCourts: Court[] = [
  { id: 'court-1', clubId: 'club-1', name: 'Teren 1', type: 'indoor', surface: 'glass', available: true, pricePerHour: 120, features: ['Iluminare LED', 'Aer conditionat'] },
  { id: 'court-2', clubId: 'club-1', name: 'Teren 2', type: 'indoor', surface: 'glass', available: true, pricePerHour: 120, features: ['Iluminare LED', 'Aer conditionat'] },
  { id: 'court-3', clubId: 'club-1', name: 'Teren 3', type: 'outdoor', surface: 'synthetic', available: true, pricePerHour: 140, features: ['Iluminare nocturna'] },
  { id: 'court-4', clubId: 'club-2', name: 'Teren A', type: 'indoor', surface: 'glass', available: true, pricePerHour: 100, features: ['Aer conditionat'] },
  { id: 'court-5', clubId: 'club-2', name: 'Teren B', type: 'outdoor', surface: 'synthetic', available: true, pricePerHour: 90, features: ['Iluminare'] },
  { id: 'court-6', clubId: 'club-3', name: 'Court 1', type: 'indoor', surface: 'glass', available: true, pricePerHour: 110, features: ['Premium', 'Aer conditionat'] },
  { id: 'court-7', clubId: 'club-3', name: 'Court 2', type: 'indoor', surface: 'glass', available: true, pricePerHour: 110, features: ['Premium', 'Aer conditionat'] },
  { id: 'court-8', clubId: 'club-4', name: 'Central Court', type: 'indoor', surface: 'grass', available: true, pricePerHour: 130, features: ['Premium', 'Iluminare LED', 'Sonorizare'] },
  { id: 'court-9', clubId: 'club-4', name: 'Court 2', type: 'outdoor', surface: 'synthetic', available: true, pricePerHour: 100, features: ['Iluminare nocturna'] },
];

export const getCourtsByClub = async (clubId: string): Promise<Court[]> => {
  await delay(400);
  return mockCourts.filter((court) => court.clubId === clubId);
};

export const getCourtById = async (id: string): Promise<Court> => {
  await delay(300);
  const court = mockCourts.find((currentCourt) => currentCourt.id === id);
  if (!court) {
    throw new Error('Court not found');
  }
  return court;
};

export const getAvailability = async (courtId: string, _date: string): Promise<TimeSlot[]> => {
  await delay(400);

  const slots: TimeSlot[] = [];
  const hours = [
    '08:00', '08:30', '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
    '12:00', '12:30', '13:00', '13:30', '14:00', '14:30', '15:00', '15:30',
    '16:00', '16:30', '17:00', '17:30', '18:00', '18:30', '19:00', '19:30',
    '20:00', '20:30', '21:00', '21:30', '22:00',
  ];

  hours.forEach((time) => {
    slots.push({
      time,
      available: Math.random() > 0.3,
      courtId,
    });
  });

  return slots;
};

export const createCourtsForClub = async (
  clubId: string,
  courts: CreateCourtInput[],
): Promise<Court[]> => {
  await delay(400);

  const createdCourts = courts.map((court) => ({
    id: createId('court'),
    clubId,
    name: court.name,
    type: court.type,
    surface: court.surface,
    available: true,
    pricePerHour: court.pricePerHour,
    features: court.features,
  }));

  mockCourts.unshift(...createdCourts);

  return createdCourts;
};
