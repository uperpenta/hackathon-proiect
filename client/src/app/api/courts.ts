import { Court, TimeSlot } from '../types';

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

const mockCourts: Court[] = [
  { id: 'court-1', clubId: 'club-1', name: 'Teren 1', type: 'indoor', surface: 'synthetic', available: true, pricePerHour: 120, features: ['Iluminare LED', 'Aer condiționat'] },
  { id: 'court-2', clubId: 'club-1', name: 'Teren 2', type: 'indoor', surface: 'synthetic', available: true, pricePerHour: 120, features: ['Iluminare LED', 'Aer condiționat'] },
  { id: 'court-3', clubId: 'club-1', name: 'Teren 3', type: 'outdoor', surface: 'glass', available: true, pricePerHour: 140, features: ['Iluminare nocturnă'] },
  { id: 'court-4', clubId: 'club-2', name: 'Teren A', type: 'indoor', surface: 'synthetic', available: true, pricePerHour: 100, features: ['Aer condiționat'] },
  { id: 'court-5', clubId: 'club-2', name: 'Teren B', type: 'outdoor', surface: 'synthetic', available: true, pricePerHour: 90, features: ['Iluminare'] },
  { id: 'court-6', clubId: 'club-3', name: 'Court 1', type: 'indoor', surface: 'glass', available: true, pricePerHour: 110, features: ['Premium', 'Aer condiționat'] },
  { id: 'court-7', clubId: 'club-3', name: 'Court 2', type: 'indoor', surface: 'glass', available: true, pricePerHour: 110, features: ['Premium', 'Aer condiționat'] },
  { id: 'court-8', clubId: 'club-4', name: 'Central Court', type: 'indoor', surface: 'synthetic', available: true, pricePerHour: 130, features: ['Premium', 'Iluminare LED', 'Sonorizare'] },
  { id: 'court-9', clubId: 'club-4', name: 'Court 2', type: 'outdoor', surface: 'glass', available: true, pricePerHour: 100, features: ['Iluminare nocturnă'] },
];

export const getCourtsByClub = async (clubId: string): Promise<Court[]> => {
  await delay(400);
  return mockCourts.filter(court => court.clubId === clubId);
};

export const getCourtById = async (id: string): Promise<Court> => {
  await delay(300);
  const court = mockCourts.find(c => c.id === id);
  if (!court) {
    throw new Error('Court not found');
  }
  return court;
};

export const getAvailability = async (courtId: string, date: string): Promise<TimeSlot[]> => {
  await delay(400);
  
  const slots: TimeSlot[] = [];
  const hours = ['08:00', '08:30', '09:00', '09:30', '10:00', '10:30', '11:00', '11:30', 
                 '12:00', '12:30', '13:00', '13:30', '14:00', '14:30', '15:00', '15:30',
                 '16:00', '16:30', '17:00', '17:30', '18:00', '18:30', '19:00', '19:30',
                 '20:00', '20:30', '21:00', '21:30', '22:00'];
  
  hours.forEach(time => {
    slots.push({
      time,
      available: Math.random() > 0.3, // 70% available
      courtId,
    });
  });
  
  return slots;
};