import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Box,
  Typography,
  IconButton,
  Alert,
} from '@mui/material';
import {
  ContentCopy,
  Share,
  Check,
  Group,
} from '@mui/icons-material';
import { toast } from 'sonner';

interface GroupCodeDialogProps {
  open: boolean;
  onClose: () => void;
  groupCode: string;
  maxParticipants: number;
  bookingDetails: {
    clubName: string;
    courtName: string;
    date: string;
    time: string;
    duration: number;
    totalPrice: number;
  };
}

export function GroupCodeDialog({
  open,
  onClose,
  groupCode,
  maxParticipants,
  bookingDetails,
}: GroupCodeDialogProps) {
  const [copied, setCopied] = useState(false);

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(groupCode);
      setCopied(true);
      toast.success('Cod copiat în clipboard!');
      
      setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch (error) {
      toast.error('Eroare la copierea codului');
    }
  };

  const handleShare = async () => {
    const shareText = `Hai să jucăm padel împreună! 🎾\n\nClub: ${bookingDetails.clubName}\nTeren: ${bookingDetails.courtName}\nData: ${bookingDetails.date}\nOra: ${bookingDetails.time}\n\nAlătură-te folosind codul: ${groupCode}\n\nLocuri disponibile: ${maxParticipants} persoane`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Rezervare Padel de Grup',
          text: shareText,
        });
        toast.success('Cod partajat cu succes!');
      } catch (error) {
        // User cancelled sharing
      }
    } else {
      // Fallback: copy to clipboard
      await navigator.clipboard.writeText(shareText);
      toast.success('Detalii copiate în clipboard!');
    }
  };

  const pricePerPerson = bookingDetails.totalPrice / maxParticipants;

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Group color="primary" />
          <Typography variant="h5" sx={{ fontWeight: 600 }}>
            Rezervare de Grup Creată!
          </Typography>
        </Box>
      </DialogTitle>

      <DialogContent>
        <Alert severity="success" sx={{ mb: 3 }}>
          Rezervarea ta de grup a fost creată cu succes! Partajează codul de mai jos cu prietenii tăi.
        </Alert>

        {/* Booking Details */}
        <Box sx={{ bgcolor: 'grey.50', p: 2, borderRadius: 2, mb: 3 }}>
          <Typography variant="subtitle2" color="text.secondary" gutterBottom>
            Detalii Rezervare
          </Typography>
          <Typography variant="body2" sx={{ mb: 0.5 }}>
            <strong>{bookingDetails.clubName}</strong> - {bookingDetails.courtName}
          </Typography>
          <Typography variant="body2" sx={{ mb: 0.5 }}>
            {bookingDetails.date} la {bookingDetails.time}
          </Typography>
          <Typography variant="body2" sx={{ mb: 2 }}>
            Durată: {bookingDetails.duration} minute
          </Typography>
          
          <Box sx={{ display: 'flex', justifyContent: 'space-between', pt: 1, borderTop: '1px solid', borderColor: 'divider' }}>
            <Typography variant="body2">
              Locuri: {maxParticipants} persoane
            </Typography>
            <Typography variant="body2" sx={{ fontWeight: 600 }}>
              {pricePerPerson.toFixed(0)} RON / persoană
            </Typography>
          </Box>
        </Box>

        {/* Group Code Display */}
        <Box sx={{ textAlign: 'center', mb: 3 }}>
          <Typography variant="body2" color="text.secondary" gutterBottom>
            Cod Grup
          </Typography>
          
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 1,
              bgcolor: 'primary.main',
              color: 'white',
              py: 2,
              px: 3,
              borderRadius: 2,
              mb: 2,
            }}
          >
            <Typography 
              variant="h3" 
              sx={{ 
                fontWeight: 700,
                letterSpacing: '0.1em',
                fontFamily: 'monospace',
              }}
            >
              {groupCode}
            </Typography>
            
            <IconButton
              onClick={handleCopyCode}
              sx={{ 
                color: 'white',
                '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.1)' }
              }}
            >
              {copied ? <Check /> : <ContentCopy />}
            </IconButton>
          </Box>

          <Button
            variant="outlined"
            startIcon={<Share />}
            onClick={handleShare}
            fullWidth
          >
            Partajează cu Prietenii
          </Button>
        </Box>

        <Alert severity="info" sx={{ mb: 2 }}>
          Prietenii tăi pot să se alăture rezervării introducând acest cod în secțiunea "Alătură-te la Grup" din meniul lor.
        </Alert>

        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', textAlign: 'center' }}>
          Codul este valabil până la data rezervării
        </Typography>
      </DialogContent>

      <DialogActions sx={{ p: 3 }}>
        <Button variant="contained" onClick={onClose} fullWidth>
          Am Înțeles
        </Button>
      </DialogActions>
    </Dialog>
  );
}
