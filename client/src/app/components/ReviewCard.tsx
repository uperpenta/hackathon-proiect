import { Card, CardContent, Box, Typography, Avatar, Rating } from '@mui/material';
import { Star } from '@mui/icons-material';
import { format } from 'date-fns';
import { ro } from 'date-fns/locale';
import type { Review } from '../types';

interface ReviewCardProps {
  review: Review;
}

export function ReviewCard({ review }: ReviewCardProps) {
  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(part => part[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const formatDate = (date: Date) => {
    return format(date, 'dd MMM yyyy', { locale: ro });
  };

  return (
    <Card 
      variant="outlined"
      sx={{ 
        '&:hover': {
          borderColor: 'primary.main',
          boxShadow: 1,
        },
        transition: 'all 0.2s'
      }}
    >
      <CardContent>
        <Box className="flex items-start gap-3">
          <Avatar 
            sx={{ 
              bgcolor: 'primary.main',
              width: 48,
              height: 48,
              fontSize: '1rem',
              fontWeight: 600
            }}
          >
            {getInitials(review.userName)}
          </Avatar>
          
          <Box sx={{ flex: 1 }}>
            <Box className="flex items-start justify-between mb-1">
              <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                {review.userName}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {formatDate(review.createdAt)}
              </Typography>
            </Box>
            
            <Rating 
              value={review.rating} 
              precision={0.5}
              size="small" 
              readOnly
              icon={<Star fontSize="inherit" />}
              sx={{ mb: 1.5 }}
            />
            
            {review.comment && (
              <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.6 }}>
                {review.comment}
              </Typography>
            )}

            {review.courtName && (
              <Typography 
                variant="caption" 
                color="text.secondary"
                sx={{ 
                  mt: 1.5,
                  display: 'block',
                  fontStyle: 'italic'
                }}
              >
                Teren: {review.courtName}
              </Typography>
            )}
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
}
