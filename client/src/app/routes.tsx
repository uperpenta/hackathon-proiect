import { createBrowserRouter } from 'react-router';
import { PublicLayout } from './layouts/PublicLayout';
import { DashboardLayout } from './layouts/DashboardLayout';
import { ProtectedRoute } from './routes/ProtectedRoute';
import { Home } from './pages/Home';
import { Login } from './pages/Login';
import { ClubListing } from './pages/ClubListing';
import { ClubDetails } from './pages/ClubDetails';
import { BookingFlow } from './pages/BookingFlow';
import { Profile } from './pages/Profile';
import { AdminDashboard } from './pages/AdminDashboard';
import { AdminBookings } from './pages/AdminBookings';
import { AdminRevenue } from './pages/AdminRevenue';
import { StaffDashboard } from './pages/StaffDashboard';
import { AdvancedAnalytics } from './pages/AdvancedAnalytics';

export const router = createBrowserRouter([
  {
    element: <PublicLayout />,
    children: [
      {
        path: '/',
        element: <Home />,
      },
      {
        path: '/clubs',
        element: <ClubListing />,
      },
      {
        path: '/clubs/:id',
        element: <ClubDetails />,
      },
      {
        path: '/login',
        element: <Login />,
      },
    ],
  },
  {
    element: (
      <ProtectedRoute>
        <DashboardLayout />
      </ProtectedRoute>
    ),
    children: [
      {
        path: '/booking/:courtId',
        element: <BookingFlow />,
      },
      {
        path: '/profile',
        element: <Profile />,
      },
      {
        path: '/admin',
        element: (
          <ProtectedRoute allowedRoles={['clubAdmin']}>
            <AdminDashboard />
          </ProtectedRoute>
        ),
      },
      {
        path: '/admin/bookings',
        element: (
          <ProtectedRoute allowedRoles={['clubAdmin']}>
            <AdminBookings />
          </ProtectedRoute>
        ),
      },
      {
        path: '/admin/revenue',
        element: (
          <ProtectedRoute allowedRoles={['clubAdmin']}>
            <AdminRevenue />
          </ProtectedRoute>
        ),
      },
      {
        path: '/admin/analytics',
        element: (
          <ProtectedRoute allowedRoles={['clubAdmin']}>
            <AdvancedAnalytics />
          </ProtectedRoute>
        ),
      },
      {
        path: '/staff',
        element: (
          <ProtectedRoute allowedRoles={['staff']}>
            <StaffDashboard />
          </ProtectedRoute>
        ),
      },
    ],
  },
]);