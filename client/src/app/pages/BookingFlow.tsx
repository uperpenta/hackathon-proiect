import React, { useState, useEffect } from 'react';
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
  MenuItem,
  Alert,
  CircularProgress,
  RadioGroup,
  FormControlLabel,
  Radio,
  Switch,
  Divider,
} from '@mui/material';
import { CreditCard, Payments } from '@mui/icons-material';
import { useParams, useNavigate } from 'react-router';
import { useAuth } from '../context/AuthContext';
import { toast } from 'sonner';
import { PageHeader } from '../components/PageHeader';
import { LoadingState } from '../components/LoadingState';
import { GroupCodeDialog } from '../components/GroupCodeDialog';
import { useCourt, useClub } from '../hooks';
import { calculatePrice, checkAvailability, createPaymentIntent, type PaymentIntentResponse } from '../api/payments';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, CardElement, useStripe, useElements } from '@stripe/react-stripe-js';

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY ?? '');

const steps = ['Selectează Data', 'Alege Ora', 'Confirmă și Plătește'];
const START_HOURS = Array.from({ length: 15 }, (_, i) => i + 8); // 8–22
const END_HOURS = Array.from({ length: 15 }, (_, i) => i + 9);   // 9–23

// ─── Stripe card section (must live inside <Elements>) ───────────────────────

interface StripeCardSectionProps {
  courtId: string;
  selectedDate: string;
  startHour: number;
  endHour: number;
  isSplit: boolean;
  onSuccess: (result: PaymentIntentResponse) => void;
  onError: (msg: string) => void;
}

const StripeCardSection: React.FC<StripeCardSectionProps> = ({
  courtId, selectedDate, startHour, endHour, isSplit, onSuccess, onError,
}) => {
  const stripe = useStripe();
  const elements = useElements();
  const [submitting, setSubmitting] = useState(false);

  const handleConfirm = async () => {
    if (!stripe || !elements) return;

    const cardElement = elements.getElement(CardElement);
    if (!cardElement) return;

    setSubmitting(true);
    try {
      const result = await createPaymentIntent({
        courtId: Number(courtId),
        bookingDate: selectedDate,
        startHour,
        endHour,
        paymentMode: isSplit ? 'split' : 'full',
        paymentMethod: 'card',
      });

      if (!result.clientSecret) {
        onSuccess(result);
        return;
      }

      const { error } = await stripe.confirmCardPayment(result.clientSecret, {
        payment_method: { card: cardElement },
      });

      if (error) {
        onError(error.message ?? 'Eroare la procesarea platii');
      } else {
        onSuccess(result);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Eroare la crearea rezervarii';
      onError(msg.includes('not available') || msg.includes('409')
        ? 'Terenul nu este disponibil pentru intervalul ales.'
        : msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Box sx={{ mt: 2 }}>
      <Typography variant="subtitle2" sx={{ mb: 1, color: 'text.secondary' }}>
        Date card
      </Typography>
      <Box
        sx={{
          border: '1px solid',
          borderColor: 'divider',
          borderRadius: 1,
          p: '14px 12px',
          mb: 2,
          '&:focus-within': { borderColor: 'primary.main', borderWidth: 2 },
        }}
      >
        <CardElement
          options={{
            style: {
              base: { fontSize: '16px', color: '#424770', '::placeholder': { color: '#aab7c4' } },
              invalid: { color: '#e53e3e' },
            },
          }}
        />
      </Box>
      <Button
        fullWidth
        variant="contained"
        size="large"
        onClick={handleConfirm}
        disabled={submitting || !stripe}
        startIcon={submitting ? <CircularProgress size={18} sx={{ color: 'inherit' }} /> : undefined}
      >
        {submitting ? 'Se proceseaza...' : 'Confirma și Plătește'}
      </Button>
    </Box>
  );
};

// ─── Main booking flow ────────────────────────────────────────────────────────

export const BookingFlow: React.FC = () => {
  const { courtId } = useParams<{ courtId: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [activeStep, setActiveStep] = useState(0);
  const [selectedDate, setSelectedDate] = useState('');
  const [startHour, setStartHour] = useState<number>(10);
  const [endHour, setEndHour] = useState<number>(12);
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'card'>('cash');
  const [isSplit, setIsSplit] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  const [calculatedPrice, setCalculatedPrice] = useState<number | null>(null);
  const [priceLoading, setPriceLoading] = useState(false);

  type AvailStatus = 'idle' | 'checking' | 'available' | 'unavailable';
  const [availStatus, setAvailStatus] = useState<AvailStatus>('idle');

  const [submittingCash, setSubmittingCash] = useState(false);
  const [groupCodeDialogOpen, setGroupCodeDialogOpen] = useState(false);
  const [joinCode, setJoinCode] = useState<string | null>(null);
  const [completedBookingId, setCompletedBookingId] = useState<number | null>(null);

  const { data: court, isLoading: courtLoading } = useCourt(courtId!);
  const { data: club } = useClub(court?.clubId || '');

  // Check availability + recalculate price whenever time/date changes on step 1
  useEffect(() => {
    if (!selectedDate || !courtId || activeStep !== 1) return;
    if (endHour <= startHour) return;

    setAvailStatus('checking');
    setPriceLoading(true);

    const id = Number(courtId);
    Promise.all([
      checkAvailability({ courtId: id, date: selectedDate, startHour, endHour }),
      calculatePrice({ courtId: id, date: selectedDate, startHour, endHour }),
    ])
      .then(([avail, price]) => {
        setAvailStatus(avail.available ? 'available' : 'unavailable');
        setCalculatedPrice(price.totalPrice);
      })
      .catch(() => {
        setAvailStatus('idle');
        setCalculatedPrice(null);
      })
      .finally(() => setPriceLoading(false));
  }, [selectedDate, startHour, endHour, courtId, activeStep]);

  // Reset availability when user changes hours (instant feedback before debounce)
  const handleStartHourChange = (val: number) => {
    setAvailStatus('idle');
    setStartHour(val);
    if (endHour <= val) setEndHour(val + 1);
  };

  const handleEndHourChange = (val: number) => {
    setAvailStatus('idle');
    setEndHour(val);
  };

  // Recalculate price on step 2 (confirm page) if needed
  useEffect(() => {
    if (!selectedDate || !courtId || activeStep !== 2) return;
    if (endHour <= startHour) return;

    setPriceLoading(true);
    calculatePrice({ courtId: Number(courtId), date: selectedDate, startHour, endHour })
      .then((res) => setCalculatedPrice(res.totalPrice))
      .catch(() => setCalculatedPrice(null))
      .finally(() => setPriceLoading(false));
  }, [activeStep]);

  const handleNext = () => {
    setValidationError(null);
    if (activeStep === 0 && !selectedDate) {
      setValidationError('Selecteaza o data');
      return;
    }
    if (activeStep === 1 && endHour <= startHour) {
      setValidationError('Ora de sfarsit trebuie sa fie dupa ora de inceput');
      return;
    }
    if (activeStep === 1 && availStatus === 'unavailable') {
      setValidationError('Intervalul selectat nu este disponibil.');
      return;
    }
    setActiveStep((p) => p + 1);
  };

  const handleBack = () => {
    setValidationError(null);
    setActiveStep((p) => p - 1);
  };

  // Called when a payment succeeds (card or cash)
  const handlePaymentSuccess = (result: PaymentIntentResponse) => {
    setCompletedBookingId(result.bookingId);
    if (isSplit && result.joinCode) {
      setJoinCode(result.joinCode);
      setGroupCodeDialogOpen(true);
    } else if (paymentMethod === 'cash') {
      toast.success(result.message || 'Rezervare confirmata! Platesti la club.');
      navigate('/profile');
    } else {
      toast.success(`Rezervare creata (ID #${result.bookingId}). Plata a fost procesata.`);
      navigate('/profile');
    }
  };

  const handleCashConfirm = async () => {
    if (!user) { toast.error('Trebuie sa fii autentificat'); return; }

    setSubmittingCash(true);
    setValidationError(null);
    try {
      const result = await createPaymentIntent({
        courtId: Number(courtId),
        bookingDate: selectedDate,
        startHour,
        endHour,
        paymentMode: 'full',
        paymentMethod: 'cash',
      });
      handlePaymentSuccess(result);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Eroare la crearea rezervarii';
      setValidationError(
        msg.includes('not available') || msg.includes('409')
          ? 'Terenul nu este disponibil pentru intervalul ales.'
          : msg,
      );
    } finally {
      setSubmittingCash(false);
    }
  };

  if (courtLoading) {
    return <LoadingState message="Se incarca informatiile terenului..." />;
  }

  const isCardPayment = paymentMethod === 'card';
  const isLastStep = activeStep === steps.length - 1;

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <PageHeader
        title={court ? `Rezerva ${court.name}` : `Rezerva teren #${courtId}`}
        subtitle={club ? `${club.name} · ${club.city}` : undefined}
        breadcrumbs={[
          { label: 'Cluburi', href: '/clubs' },
          ...(club ? [{ label: club.name, href: `/clubs/${club.id}` }] : []),
          { label: 'Rezervare' },
        ]}
      />

      <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
        {steps.map((label) => (
          <Step key={label}><StepLabel>{label}</StepLabel></Step>
        ))}
      </Stepper>

      {validationError && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setValidationError(null)}>
          {validationError}
        </Alert>
      )}

      <Paper sx={{ p: 3, border: '1px solid', borderColor: 'divider' }}>
        {/* Step 1: Date */}
        {activeStep === 0 && (
          <Box>
            <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
              Selecteaza Data
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              Alege data pentru care doresti sa rezervi terenul
            </Typography>
            <TextField
              type="date"
              fullWidth
              label="Data rezervarii"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              InputLabelProps={{ shrink: true }}
              inputProps={{ min: new Date().toISOString().split('T')[0] }}
            />
          </Box>
        )}

        {/* Step 2: Time */}
        {activeStep === 1 && (
          <Box>
            <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
              Alege Ora
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              Selecteaza intervalul orar (ore intregi)
            </Typography>

            <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
              <TextField
                select fullWidth label="Ora inceput" value={startHour}
                onChange={(e) => handleStartHourChange(Number(e.target.value))}
              >
                {START_HOURS.map((h) => (
                  <MenuItem key={h} value={h}>{h.toString().padStart(2, '0')}:00</MenuItem>
                ))}
              </TextField>

              <TextField
                select fullWidth label="Ora sfarsit" value={endHour}
                onChange={(e) => handleEndHourChange(Number(e.target.value))}
              >
                {END_HOURS.filter((h) => h > startHour).map((h) => (
                  <MenuItem key={h} value={h}>{h.toString().padStart(2, '0')}:00</MenuItem>
                ))}
              </TextField>
            </Box>

            <Box sx={{ bgcolor: 'grey.50', p: 2, borderRadius: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography variant="body2" color="text.secondary">
                Durata: {endHour - startHour} ore
              </Typography>
              {priceLoading ? (
                <CircularProgress size={20} />
              ) : calculatedPrice !== null ? (
                <Typography variant="h6" color="primary" sx={{ fontWeight: 700 }}>
                  {calculatedPrice} RON
                </Typography>
              ) : null}
            </Box>

            {availStatus === 'checking' && (
              <Alert severity="info" icon={<CircularProgress size={16} />}>
                Se verifica disponibilitatea...
              </Alert>
            )}
            {availStatus === 'available' && (
              <Alert severity="success">
                Intervalul {startHour.toString().padStart(2, '0')}:00 – {endHour.toString().padStart(2, '0')}:00 este disponibil!
              </Alert>
            )}
            {availStatus === 'unavailable' && (
              <Alert severity="error">
                Intervalul {startHour.toString().padStart(2, '0')}:00 – {endHour.toString().padStart(2, '0')}:00 nu este disponibil. Alege alt interval.
              </Alert>
            )}
          </Box>
        )}

        {/* Step 3: Confirm & Pay */}
        {activeStep === 2 && (
          <Box>
            <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
              Confirma si Plateste
            </Typography>

            {/* Summary */}
            <Box sx={{ bgcolor: 'grey.50', p: 2, borderRadius: 2, mb: 3 }}>
              {club && <Typography variant="body2" sx={{ mb: 0.5 }}><strong>Club:</strong> {club.name}</Typography>}
              {court && <Typography variant="body2" sx={{ mb: 0.5 }}><strong>Teren:</strong> {court.name}</Typography>}
              <Typography variant="body2" sx={{ mb: 0.5 }}><strong>Data:</strong> {selectedDate}</Typography>
              <Typography variant="body2" sx={{ mb: 0.5 }}>
                <strong>Interval:</strong>{' '}
                {startHour.toString().padStart(2, '0')}:00 – {endHour.toString().padStart(2, '0')}:00 ({endHour - startHour} ore)
              </Typography>
            </Box>

            {/* Payment method */}
            <Typography variant="subtitle1" sx={{ mb: 1, fontWeight: 600 }}>
              Metoda de plata
            </Typography>
            <RadioGroup value={paymentMethod} onChange={(e) => { setPaymentMethod(e.target.value as 'cash' | 'card'); setIsSplit(false); }}>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, mb: 3 }}>
                <Box
                  sx={{ border: '2px solid', borderColor: paymentMethod === 'cash' ? 'primary.main' : 'divider', borderRadius: 2, p: 2, cursor: 'pointer' }}
                  onClick={() => { setPaymentMethod('cash'); setIsSplit(false); }}
                >
                  <FormControlLabel
                    value="cash"
                    control={<Radio />}
                    label={<Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}><Payments /><Typography>Numerar la club</Typography></Box>}
                  />
                </Box>
                <Box
                  sx={{ border: '2px solid', borderColor: paymentMethod === 'card' ? 'primary.main' : 'divider', borderRadius: 2, p: 2, cursor: 'pointer' }}
                  onClick={() => setPaymentMethod('card')}
                >
                  <FormControlLabel
                    value="card"
                    control={<Radio />}
                    label={<Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}><CreditCard /><Typography>Card (Stripe)</Typography></Box>}
                  />
                </Box>
              </Box>
            </RadioGroup>

            {/* Split toggle (card only) */}
            {isCardPayment && (
              <Box sx={{ mb: 3 }}>
                <FormControlLabel
                  control={<Switch checked={isSplit} onChange={(e) => setIsSplit(e.target.checked)} />}
                  label="Impartiti costul (split · 4 jucatori)"
                />
                {isSplit && (
                  <Alert severity="info" sx={{ mt: 1 }}>
                    Vei primi un cod pe care il poti partaja. Fiecare jucator plateste propria parte.
                  </Alert>
                )}
              </Box>
            )}

            <Divider sx={{ mb: 2 }} />

            {/* Price display */}
            <Box sx={{ bgcolor: 'primary.main', color: 'white', p: 2, borderRadius: 2, textAlign: 'center', mb: 3 }}>
              <Typography variant="body2" sx={{ mb: 0.5 }}>
                {isSplit ? 'Pret Total (split intre 4)' : 'Pret Total'}
              </Typography>
              {priceLoading ? (
                <CircularProgress size={28} sx={{ color: 'white' }} />
              ) : calculatedPrice !== null ? (
                <>
                  <Typography variant="h4" sx={{ fontWeight: 700 }}>{calculatedPrice} RON</Typography>
                  {isSplit && (
                    <Typography variant="caption">{(calculatedPrice / 4).toFixed(0)} RON / persoana</Typography>
                  )}
                </>
              ) : (
                <Typography variant="body2">Se calculeaza...</Typography>
              )}
            </Box>

            {/* Stripe card element — only when card is selected */}
            {isCardPayment && (
              <Elements stripe={stripePromise}>
                <StripeCardSection
                  courtId={courtId!}
                  selectedDate={selectedDate}
                  startHour={startHour}
                  endHour={endHour}
                  isSplit={isSplit}
                  onSuccess={handlePaymentSuccess}
                  onError={(msg) => setValidationError(msg)}
                />
              </Elements>
            )}
          </Box>
        )}

        {/* Navigation */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 4 }}>
          <Button disabled={activeStep === 0} onClick={handleBack} variant="outlined">
            Inapoi
          </Button>

          {!isLastStep && (
            <Button
              variant="contained"
              onClick={handleNext}
              disabled={
                activeStep === 0 ? !selectedDate :
                endHour <= startHour || availStatus === 'checking' || availStatus === 'unavailable'
              }
            >
              Urmatorul
            </Button>
          )}

          {/* Cash confirm button — card confirm is inside StripeCardSection */}
          {isLastStep && !isCardPayment && (
            <Button
              variant="contained"
              onClick={handleCashConfirm}
              disabled={submittingCash}
              startIcon={submittingCash ? <CircularProgress size={18} /> : undefined}
            >
              {submittingCash ? 'Se proceseaza...' : 'Confirma Rezervarea'}
            </Button>
          )}
        </Box>
      </Paper>

      {joinCode && (
        <GroupCodeDialog
          open={groupCodeDialogOpen}
          onClose={() => { setGroupCodeDialogOpen(false); navigate('/profile'); }}
          groupCode={joinCode}
          maxParticipants={4}
          bookingDetails={{
            clubName: club?.name ?? '',
            courtName: court?.name ?? `Teren #${courtId}`,
            date: selectedDate,
            time: `${startHour.toString().padStart(2, '0')}:00`,
            duration: (endHour - startHour) * 60,
            totalPrice: calculatedPrice ?? 0,
          }}
        />
      )}
    </Container>
  );
};
