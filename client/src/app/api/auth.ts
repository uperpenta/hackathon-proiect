import { User } from '../types';

export interface MockGoogleAccount {
  id: string;
  name: string;
  email: string;
  role: 'user' | 'clubAdmin' | 'staff';
  clubId?: string;
}

export const mockGoogleAccounts: MockGoogleAccount[] = [
  {
    id: '1',
    name: 'Alex Popescu',
    email: 'alex@gmail.com',
    role: 'user',
  },
  {
    id: '2',
    name: 'Maria Ion',
    email: 'maria@gmail.com',
    role: 'clubAdmin',
    clubId: 'club-1',
  },
  {
    id: '3',
    name: 'Andrei Stanciu',
    email: 'andrei@gmail.com',
    role: 'staff',
    clubId: 'club-1',
  },
];

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const mockGoogleLogin = async (account: MockGoogleAccount): Promise<{ user: User; token: string }> => {
  await delay(400);
  
  const user: User = {
    id: account.id,
    name: account.name,
    email: account.email,
    role: account.role,
    clubId: account.clubId,
  };

  const token = `mock-jwt-token-${account.id}-${Date.now()}`;

  return { user, token };
};

export const logout = async (): Promise<void> => {
  await delay(200);
  localStorage.removeItem('auth_token');
  localStorage.removeItem('auth_user');
};

export const getProfile = async (userId: string): Promise<User> => {
  await delay(300);
  
  const account = mockGoogleAccounts.find(acc => acc.id === userId);
  if (!account) {
    throw new Error('User not found');
  }

  return {
    id: account.id,
    name: account.name,
    email: account.email,
    role: account.role,
    clubId: account.clubId,
  };
};
