import { Card, CardContent, Skeleton, Box } from '@mui/material';

interface SkeletonCardProps {
  variant?: 'club' | 'court' | 'booking' | 'review';
}

export function SkeletonCard({ variant = 'club' }: SkeletonCardProps) {
  if (variant === 'club') {
    return (
      <Card>
        <Skeleton variant="rectangular" height={200} />
        <CardContent>
          <Skeleton variant="text" width="80%" height={32} />
          <Skeleton variant="text" width="40%" />
          <Box sx={{ mt: 2 }}>
            <Skeleton variant="text" width="60%" />
            <Skeleton variant="text" width="50%" />
          </Box>
          <Box sx={{ mt: 2, display: 'flex', gap: 1 }}>
            <Skeleton variant="rounded" width={80} height={32} />
            <Skeleton variant="rounded" width={100} height={32} />
          </Box>
        </CardContent>
      </Card>
    );
  }

  if (variant === 'booking') {
    return (
      <Card>
        <CardContent>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
            <Skeleton variant="text" width="60%" height={28} />
            <Skeleton variant="rounded" width={80} height={24} />
          </Box>
          <Skeleton variant="text" width="50%" />
          <Skeleton variant="text" width="70%" />
          <Box sx={{ mt: 2, display: 'flex', gap: 1 }}>
            <Skeleton variant="rounded" width={100} height={36} />
            <Skeleton variant="rounded" width={100} height={36} />
          </Box>
        </CardContent>
      </Card>
    );
  }

  if (variant === 'review') {
    return (
      <Card>
        <CardContent>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
            <Skeleton variant="circular" width={40} height={40} />
            <Box sx={{ flex: 1 }}>
              <Skeleton variant="text" width="40%" />
              <Skeleton variant="text" width="60%" />
            </Box>
          </Box>
          <Skeleton variant="text" />
          <Skeleton variant="text" />
          <Skeleton variant="text" width="80%" />
        </CardContent>
      </Card>
    );
  }

  // Court variant
  return (
    <Card>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
          <Skeleton variant="text" width="50%" height={28} />
          <Skeleton variant="rounded" width={100} height={24} />
        </Box>
        <Skeleton variant="text" width="40%" />
        <Skeleton variant="text" width="60%" />
        <Skeleton variant="rounded" width="100%" height={40} sx={{ mt: 2 }} />
      </CardContent>
    </Card>
  );
}
