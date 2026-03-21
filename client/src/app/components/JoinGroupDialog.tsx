import { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  Button,
  Box,
  Typography,
  TextField,
  Alert,
  Divider,
  CircularProgress,
} from '@mui/material';
import { Group, CheckCircle } from '@mui/icons-material';
import { toast } from 'sonner';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, CardElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { previewJoinBooking, joinSplitBooking, type JoinPreview } from '../api/payments';

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY ?? '');

// ─── Stripe payment inner component ─────────────────────────────────────────

interface StripeJoinSectionProps {
  code: string;
  shareAmount: number;
  onSuccess: () => void;
  onError: (msg: string) => void;
}

function StripeJoinSection({ code, shareAmount, onSuccess, onError }: StripeJoinSectionProps) {
  const stripe = useStripe();
  const elements = useElements();
  const [submitting, setSubmitting] = useState(false);

  const handlePay = async () => {
    if (!stripe || !elements) return;
    const cardElement = elements.getElement(CardElement);
    if (!cardElement) return;

    setSubmitting(true);
    try {
      const result = await joinSplitBooking(code);

      const { error } = await stripe.confirmCardPayment(result.clientSecret, {
        payment_method: { card: cardElement },
      });

      if (error) {
        onError(error.message ?? 'Eroare la procesarea platii');
      } else {
        onSuccess();
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Eroare la alaturarea la grup';
      onError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Box>
      <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1 }}>
        Date card
      </Typography>
      <Box
        sx={{
          border: '1px solid',
          borderColor: 'divider',
          borderRadius: 1,
          p: '14px 12px',
          mb: 3,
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
        onClick={handlePay}
        disabled={submitting || !stripe}
        startIcon={submitting ? <CircularProgress size={18} sx={{ color: 'inherit' }} /> : undefined}
      >
        {submitting ? 'Se procesează...' : `Plătește ${shareAmount} RON`}
      </Button>
    </Box>
  );
}

// ─── Main dialog ─────────────────────────────────────────────────────────────

interface JoinGroupDialogProps {
  open: boolean;
  onClose: () => void;
  userId?: string;
}

type Step = 'input' | 'preview' | 'payment' | 'success';

export function JoinGroupDialog({ open, onClose }: JoinGroupDialogProps) {
  const [step, setStep] = useState<Step>('input');
  const [code, setCode] = useState('');
  const [codeError, setCodeError] = useState<string | null>(null);
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const [preview, setPreview] = useState<JoinPreview | null>(null);
  const [loading, setLoading] = useState(false);

  const handleCodeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''));
    setCodeError(null);
  };

  const handleFetchPreview = async () => {
    if (code.length < 6) { setCodeError('Codul trebuie să aibă cel puțin 6 caractere'); return; }
    setLoading(true);
    setCodeError(null);
    try {
      const data = await previewJoinBooking(code);
      setPreview(data);
      setStep('preview');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Cod invalid';
      setCodeError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handlePaymentSuccess = () => {
    toast.success('Plată procesată! Te-ai alăturat rezervării.');
    setStep('success');
    setTimeout(handleClose, 2500);
  };

  const handleClose = () => {
    setStep('input');
    setCode('');
    setCodeError(null);
    setPaymentError(null);
    setPreview(null);
    onClose();
  };

  const formatTime = (t: string) => t.slice(0, 5); // "10:00:00" → "10:00"

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Group color="primary" />
          <Typography variant="h6" sx={{ fontWeight: 600 }}>
            Alătură-te la o Rezervare de Grup
          </Typography>
        </Box>
      </DialogTitle>

      <DialogContent>

        {/* ── Step: input ── */}
        {step === 'input' && (
          <>
            <Alert severity="info" sx={{ mb: 3 }}>
              Introdu codul primit de la organizatorul rezervării
            </Alert>

            <TextField
              fullWidth autoFocus
              label="Cod rezervare"
              value={code}
              onChange={handleCodeChange}
              placeholder="A3F9C2B1"
              error={!!codeError}
              helperText={codeError ?? 'Codul are 8 caractere'}
              inputProps={{
                maxLength: 10,
                style: { textTransform: 'uppercase', letterSpacing: '0.15em', fontFamily: 'monospace', fontSize: '1.2rem', textAlign: 'center' },
              }}
              sx={{ mb: 3 }}
            />

            <Box sx={{ display: 'flex', gap: 2 }}>
              <Button variant="outlined" onClick={handleClose} fullWidth>Anulează</Button>
              <Button
                variant="contained" fullWidth
                onClick={handleFetchPreview}
                disabled={code.length < 6 || loading}
                startIcon={loading ? <CircularProgress size={16} sx={{ color: 'inherit' }} /> : undefined}
              >
                {loading ? 'Se verifică...' : 'Continuă'}
              </Button>
            </Box>
          </>
        )}

        {/* ── Step: preview ── */}
        {step === 'preview' && preview && (
          <>
            <Box sx={{ bgcolor: 'grey.50', p: 2.5, borderRadius: 2, mb: 3 }}>
              <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                Detalii rezervare
              </Typography>
              <Typography variant="h6" sx={{ fontWeight: 600 }}>
                {preview.court.club.name}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                {preview.court.club.address}, {preview.court.club.city}
              </Typography>

              <Divider sx={{ my: 1.5 }} />

              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                <Typography variant="body2" color="text.secondary">Teren</Typography>
                <Typography variant="body2" sx={{ fontWeight: 500 }}>
                  {preview.court.indoor ? 'Indoor' : 'Outdoor'}
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                <Typography variant="body2" color="text.secondary">Data</Typography>
                <Typography variant="body2" sx={{ fontWeight: 500 }}>{preview.bookingDate}</Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                <Typography variant="body2" color="text.secondary">Interval</Typography>
                <Typography variant="body2" sx={{ fontWeight: 500 }}>
                  {formatTime(preview.startTime)} – {formatTime(preview.endTime)}
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                <Typography variant="body2" color="text.secondary">Locuri rămase</Typography>
                <Typography variant="body2" sx={{ fontWeight: 500 }}>{preview.spotsLeft}</Typography>
              </Box>

              <Box sx={{ bgcolor: 'primary.main', color: 'white', p: 2, borderRadius: 1, textAlign: 'center' }}>
                <Typography variant="body2" sx={{ mb: 0.5 }}>Suma ta</Typography>
                <Typography variant="h4" sx={{ fontWeight: 700 }}>{preview.shareAmount} RON</Typography>
                <Typography variant="caption">din {preview.totalPrice} RON total (4 jucători)</Typography>
              </Box>
            </Box>

            <Box sx={{ display: 'flex', gap: 2 }}>
              <Button variant="outlined" onClick={() => setStep('input')} fullWidth>Înapoi</Button>
              <Button variant="contained" onClick={() => setStep('payment')} fullWidth>
                Continuă spre plată
              </Button>
            </Box>
          </>
        )}

        {/* ── Step: payment ── */}
        {step === 'payment' && preview && (
          <>
            <Box sx={{ bgcolor: 'grey.50', p: 2, borderRadius: 1, mb: 3 }}>
              <Typography variant="body2">
                <strong>{preview.court.club.name}</strong> · {preview.bookingDate} · {formatTime(preview.startTime)}–{formatTime(preview.endTime)}
              </Typography>
            </Box>

            {paymentError && (
              <Alert severity="error" sx={{ mb: 2 }} onClose={() => setPaymentError(null)}>
                {paymentError}
              </Alert>
            )}

            <Elements stripe={stripePromise}>
              <StripeJoinSection
                code={code}
                shareAmount={preview.shareAmount}
                onSuccess={handlePaymentSuccess}
                onError={(msg) => setPaymentError(msg)}
              />
            </Elements>

            <Button variant="text" onClick={() => setStep('preview')} fullWidth sx={{ mt: 1 }}>
              Înapoi
            </Button>
          </>
        )}

        {/* ── Step: success ── */}
        {step === 'success' && (
          <Box sx={{ textAlign: 'center', py: 4 }}>
            <CheckCircle sx={{ fontSize: 80, color: 'success.main', mb: 2 }} />
            <Typography variant="h5" sx={{ mb: 1, fontWeight: 600 }}>
              Te-ai alăturat cu succes!
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Plata a fost procesată. Ne vedem pe teren!
            </Typography>
          </Box>
        )}

      </DialogContent>
    </Dialog>
  );
}
