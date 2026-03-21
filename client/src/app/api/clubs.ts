import type { Club } from '../types';

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));
const createId = (prefix: string) => `${prefix}-${Date.now()}-${Math.floor(Math.random() * 10000)}`;

export interface CreateClubInput {
  name: string;
  city: string;
  address: string;
  description: string;
  imageUrl?: string;
  facilities: string[];
  pricePerHour: number;
}

const mockClubs: Club[] = [
  {
    id: 'club-1',
    name: 'Padel Arena București',
    city: 'București',
    address: 'Str. Sportului 10, București',
    description: 'Cel mai modern club de padel din București, cu 8 terenuri indoor și outdoor.',
    imageUrl: 'https://images.unsplash.com/photo-1554068865-24cecd4e34b8?w=800&h=600&fit=crop',
    rating: 4.8,
    reviewCount: 142,
    facilities: ['Parcare', 'Vestiar', 'Dus', 'Bar', 'Magazin echipament'],
    pricePerHour: 120,
  },
  {
    id: 'club-2',
    name: 'Sport Club Padel',
    city: 'București',
    address: 'Bd. Aviatorilor 25, București',
    description: 'Club de padel premium cu terenuri de înaltă calitate și echipament profesional.',
    imageUrl: 'https://images.unsplash.com/photo-1622163642998-1ea32b0bbc67?w=800&h=600&fit=crop',
    rating: 4.6,
    reviewCount: 98,
    facilities: ['Parcare', 'Vestiar', 'Dus', 'Cafenea'],
    pricePerHour: 100,
  },
  {
    id: 'club-3',
    name: 'Cluj Padel Center',
    city: 'Cluj-Napoca',
    address: 'Str. Observatorului 34, Cluj-Napoca',
    description: 'Primul club de padel din Cluj, cu atmosferă prietenoasă și personal dedicat.',
    imageUrl: 'https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?w=800&h=600&fit=crop',
    rating: 4.7,
    reviewCount: 76,
    facilities: ['Parcare', 'Vestiar', 'Bar'],
    pricePerHour: 90,
  },
  {
    id: 'club-4',
    name: 'Timișoara Padel Hub',
    city: 'Timișoara',
    address: 'Str. Stadionului 15, Timișoara',
    description: 'Complex sportiv modern cu focus pe padel, echipat cu cele mai noi facilități.',
    imageUrl: 'https://images.unsplash.com/photo-1595435742656-5272d0e3e1e8?w=800&h=600&fit=crop',
    rating: 4.9,
    reviewCount: 201,
    facilities: ['Parcare', 'Vestiar', 'Dus', 'Bar', 'Restaurant', 'Magazin'],
    pricePerHour: 110,
  },
];

export const getClubs = async (filters?: { city?: string }): Promise<Club[]> => {
  await delay(500);
  
  let clubs = [...mockClubs];
  
  if (filters?.city) {
    clubs = clubs.filter(club => club.city.toLowerCase().includes(filters.city!.toLowerCase()));
  }
  
  return clubs;
};

export const getClubById = async (id: string): Promise<Club> => {
  await delay(400);
  
  const club = mockClubs.find(c => c.id === id);
  if (!club) {
    throw new Error('Club not found');
  }
  
  return club;
};

export const createClub = async (input: CreateClubInput): Promise<Club> => {
  await delay(500);

  const club: Club = {
    id: createId('club'),
    name: input.name,
    city: input.city,
    address: input.address,
    description: input.description,
    imageUrl: input.imageUrl || 'https://images.unsplash.com/photo-1554068865-24cecd4e34b8?w=800&h=600&fit=crop',
    rating: 0,
    reviewCount: 0,
    facilities: input.facilities,
    pricePerHour: input.pricePerHour,
  };

  mockClubs.unshift(club);

  return club;
};

export const getClubCount = () => mockClubs.length;
