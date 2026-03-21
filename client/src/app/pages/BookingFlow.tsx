import React, { useState } from 'react';
import {
  Container,
  Typography,
  Box,
  Stepper,
  Step,
  StepLabel,
  Button,
  Paper,
  TextField,
  FormControlLabel,
  Switch,
  Alert,
} from '@mui/material';
import { useParams, useNavigate } from 'react-router';
import { useAuth } from '../context/AuthContext';
import { toast } from 'sonner';
import { PageHeader } from '../components/PageHeader';
import { LoadingState } from '../components/LoadingState';
import { TimeSlotPicker } from '../components/TimeSlotPicker';
import { DurationSelector } from '../components/DurationSelector';
import { PaymentDialog } from '../components/PaymentDialog';
import { GroupCodeDialog } from '../components/GroupCodeDialog';
import {
  useCourt,
  useAvailability,
  useCreateBooking,
  useCreateGroupBooking,
  useClub,
  useProcessPayment,
} from '../hooks';
import { validateBookingTime, validateMaxParticipants, formatDate } from '../utils';

const steps = ['Selectează Data', 'Alege Ora și Durata', 'Confirmă Rezervarea'];

export const BookingFlow: React.FC = () => {
  const { courtId } = useParams<{ courtId: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [activeStep, setActiveStep] = useState(0);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [duration, setDuration] = useState(60);
  const [isGroupBooking, setIsGroupBooking] = useState(false);
  const [maxParticipants, setMaxParticipants] = useState(4);
  const [validationError, setValidationError] = useState<string | null>(null);
  
  // Payment and group code dialogs
  const [paymentDialogOpen, setPaymentDialogOpen] = useState(false);
  const [groupCodeDialogOpen, setGroupCodeDialogOpen] = useState(false);
  const [createdBookingId, setCreatedBookingId] = useState<string | null>(null);
  const [groupCode, setGroupCode] = useState<string | null>(null);

  const { data: court, isLoading: courtLoading } = useCourt(courtId!);
  const { data: club } = useClub(court?.clubId || '');
  const { data: slots, isLoading: slotsLoading } = useAvailability(
    courtId!,
    selectedDate
  );

  const createBookingMutation = useCreateBooking();
  const createGroupMutation = useCreateGroupBooking();
  const processPaymentMutation = useProcessPayment();

  const handleNext = () => {
    setValidationError(null);
    
    // Validate on step 1 (time & duration selection)
    if (activeStep === 1 && selectedTime) {
      const startDateTime = new Date(`${selectedDate}T${selectedTime}`);
      const endDateTime = new Date(startDateTime.getTime() + duration * 60000);
      
      const validation = validateBookingTime(startDateTime, endDateTime);
      if (!validation.isValid) {
        setValidationError(validation.error || 'Validare eșuată');
        return;
      }
    }
    
    // Validate group participants
    if (activeStep === 2 && isGroupBooking) {
      const validation = validateMaxParticipants(maxParticipants);
      if (!validation.isValid) {
        setValidationError(validation.error || 'Număr invalid de participanți');
        return;
      }
    }
    
    setActiveStep((prev) => prev + 1);
  };

  const handleBack = () => {
    setValidationError(null);
    setActiveStep((prev) => prev - 1);
  };

  const handleConfirm = async () => {
    if (!user || !court || !club) return;

    const startDateTime = new Date(`${selectedDate}T${selectedTime}`);
    const endDateTime = new Date(startDateTime.getTime() + duration * 60000);
    const pricePerHour = court.pricePerHour || club.pricePerHour || 120;
    const totalPrice = (duration / 60) * pricePerHour;

    // Final validation before submission
    const timeValidation = validateBookingTime(startDateTime, endDateTime);
    if (!timeValidation.isValid) {
      toast.error(timeValidation.error);
      return;
    }

    if (isGroupBooking) {
      const participantsValidation = validateMaxParticipants(maxParticipants);
      if (!participantsValidation.isValid) {
        toast.error(participantsValidation.error);
        return;
      }
    }

    const bookingData = {
      userId: user.id,
      courtId: court.id,
      clubId: court.clubId,
      courtName: court.name,
      clubName: club.name,
      startTime: startDateTime,
      endTime: endDateTime,
      duration,
      status: 'pending' as const,
      totalPrice,
      paymentStatus: 'pending' as const,
      isGroupBooking,
    };

    try {
      if (isGroupBooking) {
        const result = await createGroupMutation.mutateAsync({
          bookingData,
          maxParticipants,
        });
        
        setGroupCode(result.code);
        setCreatedBookingId(result.bookingId);
        
        // Show group code dialog
        setGroupCodeDialogOpen(true);
        
      } else {
        const result = await createBookingMutation.mutateAsync(bookingData);
        setCreatedBookingId(result.id);
        
        // Open payment dialog
        setPaymentDialogOpen(true);
      }
    } catch (error) {
      toast.error('Eroare la crearea rezervării');
    }
  };

  const handlePaymentComplete = async (method: string) => {
    if (!createdBookingId || !court || !club) return;
    
    const totalPrice = (duration / 60) * (court.pricePerHour || club.pricePerHour || 120);
    
    await processPaymentMutation.mutateAsync({
      bookingId: createdBookingId,
      amount: totalPrice,
      method,
    });
    
    setPaymentDialogOpen(false);
  };

  const handleGroupCodeDialogClose = () => {
    setGroupCodeDialogOpen(false);
    // Navigate to profile after showing group code
    navigate('/profile');
  };

  if (courtLoading) {
    return <LoadingState message="Se încarcă informațiile terenului..." />;
  }

  if (!court || !club) {
    return (
      <Container maxWidth="md" sx={{ py: 4 }}>
        <Alert severity="error">Terenul nu a fost găsit</Alert>
        <Button onClick={() => navigate('/clubs')} sx={{ mt: 2 }}>
          Înapoi la cluburi
        </Button>
      </Container>
    );
  }

  const canProceed = () => {
    if (activeStep === 0) return !!selectedDate;
    if (activeStep === 1) return !!selectedTime && duration > 0;
    return true;
  };

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <PageHeader
        title={`Rezervă ${court.name}`}
        subtitle={`${club.name} - ${club.city}`}
        breadcrumbs={[
          { label: 'Cluburi', href: '/clubs' },
          { label: club.name, href: `/clubs/${club.id}` },
          { label: 'Rezervare' }
        ]}
      />

      <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
        {steps.map((label) => (
          <Step key={label}>
            <StepLabel>{label}</StepLabel>
          </Step>
        ))}
      </Stepper>

      {validationError && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setValidationError(null)}>
          {validationError}
        </Alert>
      )}

      <Paper sx={{ p: 3, border: '1px solid', borderColor: 'divider' }}>
        {/* Step 1: Select Date */}
        {activeStep === 0 && (
          <Box>
            <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
              Selectează Data
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              Alege data pentru care dorești să rezervi terenul
            </Typography>
            <TextField
              type="date"
              fullWidth
              label="Data rezervării"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              InputLabelProps={{ shrink: true }}
              inputProps={{
                min: new Date().toISOString().split('T')[0],
              }}
            />
          </Box>
        )}

        {/* Step 2: Select Time & Duration */}
        {activeStep === 1 && (
          <Box>
            <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
              Alege Ora și Durata
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              Selectează intervalul orar și durata rezervării
            </Typography>

            {/* Duration Selector */}
            <Box sx={{ mb: 4 }}>
              <DurationSelector
                value={duration}
                onChange={setDuration}
                options={[30, 60, 90, 120]}
                pricePerHour={court.pricePerHour || club.pricePerHour}
              />
            </Box>

            {/* Time Slot Picker */}
            {slotsLoading ? (
              <LoadingState message="Se încarcă intervalele disponibile..." />
            ) : slots && slots.length > 0 ? (
              <TimeSlotPicker
                slots={slots}
                selectedTime={selectedTime}
                onSelectTime={setSelectedTime}
                duration={duration}
              />
            ) : (
              <Alert severity="info">
                Nu există intervale disponibile pentru data selectată
              </Alert>
            )}
          </Box>
        )}

        {/* Step 3: Confirm Booking */}
        {activeStep === 2 && (
          <Box>
            <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
              Confirmă Rezervarea
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              Verifică detaliile rezervării tale
            </Typography>

            <Box
              sx={{
                bgcolor: 'grey.50',
                p: 3,
                borderRadius: 2,
                mb: 3,
              }}
            >
              <Typography variant="body1" sx={{ mb: 1 }}>
                <strong>Club:</strong> {club.name}
              </Typography>
              <Typography variant="body1" sx={{ mb: 1 }}>
                <strong>Teren:</strong> {court.name} ({court.type})
              </Typography>
              <Typography variant="body1" sx={{ mb: 1 }}>
                <strong>Data:</strong> {formatDate(new Date(selectedDate), 'EEEE, dd MMMM yyyy')}
              </Typography>
              <Typography variant="body1" sx={{ mb: 1 }}>
                <strong>Ora:</strong> {selectedTime}
              </Typography>
              <Typography variant="body1" sx={{ mb: 1 }}>
                <strong>Durata:</strong> {duration} minute
              </Typography>
            </Box>

            {/* Group Booking Option */}
            <Box sx={{ mb: 3 }}>
              <FormControlLabel
                control={
                  <Switch
                    checked={isGroupBooking}
                    onChange={(e) => setIsGroupBooking(e.target.checked)}
                  />
                }
                label="Rezervare de grup"
              />
              {isGroupBooking && (
                <Box sx={{ mt: 2 }}>
                  <TextField
                    type="number"
                    label="Număr maxim de participanți"
                    value={maxParticipants}
                    onChange={(e) => setMaxParticipants(Number(e.target.value))}
                    inputProps={{ min: 2, max: 10 }}
                    fullWidth
                    helperText="Vei primi un cod pe care îl poți partaja cu prietenii (minim 2, maxim 10 participanți)"
                    error={maxParticipants < 2 || maxParticipants > 10}
                  />
                </Box>
              )}
            </Box>

            {/* Price Summary */}
            <Box
              sx={{
                bgcolor: 'primary.main',
                color: 'white',
                p: 2,
                borderRadius: 2,
                textAlign: 'center',
              }}
            >
              <Typography variant="body2" sx={{ mb: 1 }}>
                Preț Total
              </Typography>
              <Typography variant="h4" sx={{ fontWeight: 700 }}>
                {((duration / 60) * (court.pricePerHour || club.pricePerHour || 120)).toFixed(0)} RON
              </Typography>
              {isGroupBooking && maxParticipants >= 2 && (
                <Typography variant="caption" sx={{ mt: 1, display: 'block' }}>
                  Preț per persoană: {(
                    ((duration / 60) * (court.pricePerHour || club.pricePerHour || 120)) / maxParticipants
                  ).toFixed(0)} RON
                </Typography>
              )}
            </Box>
          </Box>
        )}

        {/* Navigation Buttons */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 4 }}>
          <Button
            disabled={activeStep === 0}
            onClick={handleBack}
            variant="outlined"
          >
            Înapoi
          </Button>

          {activeStep === steps.length - 1 ? (
            <Button
              variant="contained"
              onClick={handleConfirm}
              disabled={
                createBookingMutation.isPending || createGroupMutation.isPending ||
                (isGroupBooking && (maxParticipants < 2 || maxParticipants > 10))
              }
            >
              {createBookingMutation.isPending || createGroupMutation.isPending
                ? 'Se procesează...'
                : 'Confirmă Rezervarea'}
            </Button>
          ) : (
            <Button
              variant="contained"
              onClick={handleNext}
              disabled={!canProceed()}
            >
              Următorul
            </Button>
          )}
        </Box>
      </Paper>
      
      {/* Payment Dialog */}
      {court && club && (
        <PaymentDialog
          open={paymentDialogOpen}
          onClose={() => setPaymentDialogOpen(false)}
          onPaymentComplete={handlePaymentComplete}
          amount={(duration / 60) * (court.pricePerHour || club.pricePerHour || 120)}
          bookingDetails={{
            clubName: club.name,
            courtName: court.name,
            date: selectedDate,
            time: selectedTime,
            duration,
          }}
        />
      )}
      
      {/* Group Code Dialog */}
      {court && club && groupCode && (
        <GroupCodeDialog
          open={groupCodeDialogOpen}
          onClose={handleGroupCodeDialogClose}
          groupCode={groupCode}
          maxParticipants={maxParticipants}
          bookingDetails={{
            clubName: club.name,
            courtName: court.name,
            date: selectedDate,
            time: selectedTime,
            duration,
            totalPrice: (duration / 60) * (court.pricePerHour || club.pricePerHour || 120),
          }}
        />
      )}
    </Container>
  );
};