import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Box,
  Typography,
  TextField,
  Alert,
  CircularProgress,
  Divider,
} from '@mui/material';
import {
  Group,
  CheckCircle,
  People,
} from '@mui/icons-material';
import { useJoinGroup, useGroupBookingByCode } from '../hooks';
import { toast } from 'sonner';

interface JoinGroupDialogProps {
  open: boolean;
  onClose: () => void;
  userId: string;
}

export function JoinGroupDialog({ open, onClose, userId }: JoinGroupDialogProps) {
  const [code, setCode] = useState('');
  const [step, setStep] = useState<'input' | 'preview' | 'success'>('input');
  const [groupData, setGroupData] = useState<any>(null);

  const joinGroupMutation = useJoinGroup();
  const [isLoadingPreview, setIsLoadingPreview] = useState(false);
  const [previewError, setPreviewError] = useState<string | null>(null);

  const handleCodeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '');
    setCode(value);
    setPreviewError(null);
  };

  const handlePreview = async () => {
    if (code.length < 6) {
      setPreviewError('Codul trebuie să aibă cel puțin 6 caractere');
      return;
    }

    setIsLoadingPreview(true);
    setPreviewError(null);

    try {
      // Simulate API call to get group booking details
      await new Promise(resolve => setTimeout(resolve, 800));
      
      // Mock group booking data
      const mockGroupBooking = {
        code,
        clubName: 'Padel Arena București',
        courtName: 'Teren 2',
        date: '24 Martie 2026',
        time: '18:00',
        duration: 90,
        maxParticipants: 4,
        currentParticipants: 2,
        pricePerPerson: 45,
        creatorName: 'Ion Popescu',
      };

      setGroupData(mockGroupBooking);
      setStep('preview');
    } catch (error) {
      setPreviewError('Cod invalid sau rezervarea nu mai este disponibilă');
    } finally {
      setIsLoadingPreview(false);
    }
  };

  const handleJoin = async () => {
    try {
      await joinGroupMutation.mutateAsync({ code, userId });
      setStep('success');
      
      setTimeout(() => {
        handleClose();
      }, 2500);
    } catch (error: any) {
      toast.error(error.message || 'Eroare la alăturarea la grup');
    }
  };

  const handleClose = () => {
    if (!joinGroupMutation.isPending && !isLoadingPreview) {
      setCode('');
      setStep('input');
      setGroupData(null);
      setPreviewError(null);
      onClose();
    }
  };

  if (step === 'success') {
    return (
      <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
        <DialogContent>
          <Box sx={{ textAlign: 'center', py: 4 }}>
            <CheckCircle sx={{ fontSize: 80, color: 'success.main', mb: 2 }} />
            <Typography variant="h5" sx={{ mb: 1, fontWeight: 600 }}>
              Te-ai alăturat cu succes!
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Rezervarea ta de grup a fost confirmată
            </Typography>
          </Box>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Group color="primary" />
          <Typography variant="h5" sx={{ fontWeight: 600 }}>
            Alătură-te la o Rezervare de Grup
          </Typography>
        </Box>
      </DialogTitle>

      <DialogContent>
        {step === 'input' && (
          <>
            <Alert severity="info" sx={{ mb: 3 }}>
              Introdu codul primit de la persoana care a creat rezervarea de grup
            </Alert>

            <TextField
              fullWidth
              label="Cod Grup"
              value={code}
              onChange={handleCodeChange}
              placeholder="GRPXXX123"
              error={!!previewError}
              helperText={previewError || 'Codul are de obicei 6-8 caractere'}
              inputProps={{
                maxLength: 10,
                style: { 
                  textTransform: 'uppercase',
                  letterSpacing: '0.1em',
                  fontFamily: 'monospace',
                  fontSize: '1.2rem',
                  textAlign: 'center',
                }
              }}
              sx={{ mb: 3 }}
              autoFocus
            />

            <Box sx={{ display: 'flex', gap: 2 }}>
              <Button
                variant="outlined"
                onClick={handleClose}
                fullWidth
              >
                Anulează
              </Button>
              <Button
                variant="contained"
                onClick={handlePreview}
                disabled={code.length < 6 || isLoadingPreview}
                startIcon={isLoadingPreview && <CircularProgress size={20} />}
                fullWidth
              >
                {isLoadingPreview ? 'Verificare...' : 'Continuă'}
              </Button>
            </Box>
          </>
        )}

        {step === 'preview' && groupData && (
          <>
            <Alert severity="success" sx={{ mb: 3 }}>
              Cod valid! Verifică detaliile rezervării mai jos.
            </Alert>

            {/* Group Booking Details */}
            <Box sx={{ bgcolor: 'grey.50', p: 3, borderRadius: 2, mb: 3 }}>
              <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                Detalii Rezervare
              </Typography>
              
              <Typography variant="h6" sx={{ mb: 1, fontWeight: 600 }}>
                {groupData.clubName}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                {groupData.courtName}
              </Typography>

              <Divider sx={{ my: 2 }} />

              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                <Typography variant="body2" color="text.secondary">
                  Data și Ora:
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: 500 }}>
                  {groupData.date} la {groupData.time}
                </Typography>
              </Box>

              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                <Typography variant="body2" color="text.secondary">
                  Durată:
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: 500 }}>
                  {groupData.duration} minute
                </Typography>
              </Box>

              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                <Typography variant="body2" color="text.secondary">
                  Organizator:
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: 500 }}>
                  {groupData.creatorName}
                </Typography>
              </Box>

              <Divider sx={{ my: 2 }} />

              {/* Participants Info */}
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <People sx={{ fontSize: 20, color: 'text.secondary' }} />
                  <Typography variant="body2" color="text.secondary">
                    Participanți:
                  </Typography>
                </Box>
                <Typography variant="body2" sx={{ fontWeight: 500 }}>
                  {groupData.currentParticipants} / {groupData.maxParticipants} locuri ocupate
                </Typography>
              </Box>

              {/* Price Per Person */}
              <Box 
                sx={{ 
                  bgcolor: 'primary.main', 
                  color: 'white', 
                  p: 2, 
                  borderRadius: 1,
                  textAlign: 'center' 
                }}
              >
                <Typography variant="body2" sx={{ mb: 0.5 }}>
                  Preț per Persoană
                </Typography>
                <Typography variant="h4" sx={{ fontWeight: 700 }}>
                  {groupData.pricePerPerson} RON
                </Typography>
              </Box>
            </Box>

            {groupData.currentParticipants >= groupData.maxParticipants && (
              <Alert severity="warning" sx={{ mb: 2 }}>
                Această rezervare de grup este completă. Nu mai sunt locuri disponibile.
              </Alert>
            )}

            <Box sx={{ display: 'flex', gap: 2 }}>
              <Button
                variant="outlined"
                onClick={() => setStep('input')}
                fullWidth
              >
                Înapoi
              </Button>
              <Button
                variant="contained"
                onClick={handleJoin}
                disabled={
                  joinGroupMutation.isPending || 
                  groupData.currentParticipants >= groupData.maxParticipants
                }
                startIcon={joinGroupMutation.isPending && <CircularProgress size={20} />}
                fullWidth
              >
                {joinGroupMutation.isPending ? 'Se procesează...' : 'Confirmă Participarea'}
              </Button>
            </Box>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
