import type { UserRole } from '../types';

export interface NavigationItem {
  label: string;
  path: string;
}

export const getNavigationItems = (role?: UserRole): NavigationItem[] => {
  const items: NavigationItem[] = [
    { label: 'Acasă', path: '/' },
    { label: 'Cluburi', path: '/clubs' },
  ];

  if (!role) {
    return items;
  }

  items.push({ label: 'Profil', path: '/profile' });

  if (role === 'clubAdmin') {
    items.push(
      { label: 'Admin', path: '/admin' },
      { label: 'Rezervari', path: '/admin/bookings' },
      { label: 'Venituri', path: '/admin/revenue' },
      { label: 'Analytics (Soon)', path: '/admin/analytics' },
    );
  }

  if (role === 'staff') {
    items.push({ label: 'Staff', path: '/staff' });
  }

  return items;
};

export const getDefaultRouteForRole = (role?: UserRole) => {
  switch (role) {
    case 'clubAdmin':
      return '/admin';
    case 'staff':
      return '/staff';
    case 'user':
      return '/profile';
    default:
      return '/';
  }
};
