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
  RadioGroup,
  FormControlLabel,
  Radio,
  Divider,
  Alert,
  CircularProgress,
} from '@mui/material';
import {
  CreditCard,
  AccountBalance,
  Payments,
  CheckCircle,
} from '@mui/icons-material';
import { formatCurrency } from '../utils';

type PaymentMethod = 'card' | 'cash' | 'transfer';

interface PaymentDialogProps {
  open: boolean;
  onClose: () => void;
  onPaymentComplete: (method: PaymentMethod) => Promise<void>;
  amount: number;
  bookingDetails: {
    clubName: string;
    courtName: string;
    date: string;
    time: string;
    duration: number;
  };
}

export function PaymentDialog({
  open,
  onClose,
  onPaymentComplete,
  amount,
  bookingDetails,
}: PaymentDialogProps) {
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('card');
  const [processing, setProcessing] = useState(false);
  const [success, setSuccess] = useState(false);
  
  // Card details
  const [cardNumber, setCardNumber] = useState('');
  const [cardName, setCardName] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [cvv, setCvv] = useState('');
  
  // Transfer details
  const [iban, setIban] = useState('');
  
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateCard = () => {
    const newErrors: Record<string, string> = {};
    
    if (paymentMethod === 'card') {
      if (cardNumber.replace(/\s/g, '').length !== 16) {
        newErrors.cardNumber = 'Numărul cardului trebuie să aibă 16 cifre';
      }
      
      if (!cardName.trim()) {
        newErrors.cardName = 'Numele de pe card este obligatoriu';
      }
      
      if (!/^\d{2}\/\d{2}$/.test(expiryDate)) {
        newErrors.expiryDate = 'Format invalid (MM/YY)';
      }
      
      if (cvv.length !== 3) {
        newErrors.cvv = 'CVV trebuie să aibă 3 cifre';
      }
    }
    
    if (paymentMethod === 'transfer') {
      if (!iban.trim() || iban.length < 20) {
        newErrors.iban = 'IBAN invalid';
      }
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handlePayment = async () => {
    if (paymentMethod !== 'cash' && !validateCard()) {
      return;
    }

    setProcessing(true);
    setErrors({});

    try {
      // Simulate payment processing delay
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      await onPaymentComplete(paymentMethod);
      
      setSuccess(true);
      
      // Close dialog after showing success message
      setTimeout(() => {
        handleClose();
      }, 1500);
      
    } catch (error) {
      setErrors({ general: 'Plata a eșuat. Vă rugăm să încercați din nou.' });
    } finally {
      setProcessing(false);
    }
  };

  const handleClose = () => {
    if (!processing) {
      setSuccess(false);
      setCardNumber('');
      setCardName('');
      setExpiryDate('');
      setCvv('');
      setIban('');
      setErrors({});
      onClose();
    }
  };

  const formatCardNumber = (value: string) => {
    const cleaned = value.replace(/\s/g, '');
    const chunks = cleaned.match(/.{1,4}/g) || [];
    return chunks.join(' ');
  };

  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\s/g, '');
    if (/^\d{0,16}$/.test(value)) {
      setCardNumber(formatCardNumber(value));
    }
  };

  const handleExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length >= 2) {
      value = value.slice(0, 2) + '/' + value.slice(2, 4);
    }
    setExpiryDate(value);
  };

  const handleCvvChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (/^\d{0,3}$/.test(value)) {
      setCvv(value);
    }
  };

  if (success) {
    return (
      <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
        <DialogContent>
          <Box sx={{ textAlign: 'center', py: 4 }}>
            <CheckCircle sx={{ fontSize: 80, color: 'success.main', mb: 2 }} />
            <Typography variant="h5" sx={{ mb: 1, fontWeight: 600 }}>
              Plată Efectuată cu Succes!
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Rezervarea ta a fost confirmată
            </Typography>
          </Box>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
      <DialogTitle>
        <Typography variant="h5" sx={{ fontWeight: 600 }}>
          Finalizare Plată
        </Typography>
      </DialogTitle>

      <DialogContent>
        {/* Booking Summary */}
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
          <Typography variant="body2">
            Durată: {bookingDetails.duration} minute
          </Typography>
          
          <Divider sx={{ my: 2 }} />
          
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="h6" sx={{ fontWeight: 600 }}>
              Total de Plată:
            </Typography>
            <Typography variant="h5" sx={{ fontWeight: 700, color: 'primary.main' }}>
              {formatCurrency(amount)}
            </Typography>
          </Box>
        </Box>

        {errors.general && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {errors.general}
          </Alert>
        )}

        {/* Payment Method Selection */}
        <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 600 }}>
          Selectează Metoda de Plată
        </Typography>

        <RadioGroup
          value={paymentMethod}
          onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
        >
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {/* Card Payment */}
            <Box
              sx={{
                border: '2px solid',
                borderColor: paymentMethod === 'card' ? 'primary.main' : 'divider',
                borderRadius: 2,
                p: 2,
                cursor: 'pointer',
                transition: 'all 0.2s',
                '&:hover': {
                  borderColor: 'primary.main',
                  bgcolor: 'action.hover',
                },
              }}
              onClick={() => setPaymentMethod('card')}
            >
              <FormControlLabel
                value="card"
                control={<Radio />}
                label={
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <CreditCard />
                    <Typography variant="body1" sx={{ fontWeight: 500 }}>
                      Card Bancar
                    </Typography>
                  </Box>
                }
              />

              {paymentMethod === 'card' && (
                <Box sx={{ mt: 2, pl: 4 }}>
                  <TextField
                    fullWidth
                    label="Număr Card"
                    value={cardNumber}
                    onChange={handleCardNumberChange}
                    placeholder="1234 5678 9012 3456"
                    error={!!errors.cardNumber}
                    helperText={errors.cardNumber}
                    sx={{ mb: 2 }}
                    inputProps={{ maxLength: 19 }}
                  />
                  
                  <TextField
                    fullWidth
                    label="Nume de pe Card"
                    value={cardName}
                    onChange={(e) => setCardName(e.target.value)}
                    placeholder="NUME PRENUME"
                    error={!!errors.cardName}
                    helperText={errors.cardName}
                    sx={{ mb: 2 }}
                  />
                  
                  <Box sx={{ display: 'flex', gap: 2 }}>
                    <TextField
                      label="Data Expirare"
                      value={expiryDate}
                      onChange={handleExpiryChange}
                      placeholder="MM/YY"
                      error={!!errors.expiryDate}
                      helperText={errors.expiryDate}
                      inputProps={{ maxLength: 5 }}
                    />
                    
                    <TextField
                      label="CVV"
                      value={cvv}
                      onChange={handleCvvChange}
                      placeholder="123"
                      error={!!errors.cvv}
                      helperText={errors.cvv}
                      inputProps={{ maxLength: 3 }}
                      type="password"
                    />
                  </Box>
                </Box>
              )}
            </Box>

            {/* Cash Payment */}
            <Box
              sx={{
                border: '2px solid',
                borderColor: paymentMethod === 'cash' ? 'primary.main' : 'divider',
                borderRadius: 2,
                p: 2,
                cursor: 'pointer',
                transition: 'all 0.2s',
                '&:hover': {
                  borderColor: 'primary.main',
                  bgcolor: 'action.hover',
                },
              }}
              onClick={() => setPaymentMethod('cash')}
            >
              <FormControlLabel
                value="cash"
                control={<Radio />}
                label={
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Payments />
                    <Typography variant="body1" sx={{ fontWeight: 500 }}>
                      Numerar la Club
                    </Typography>
                  </Box>
                }
              />
              
              {paymentMethod === 'cash' && (
                <Alert severity="info" sx={{ mt: 2, ml: 4 }}>
                  Vei plăti în numerar la clubul de padel
                </Alert>
              )}
            </Box>

            {/* Bank Transfer */}
            <Box
              sx={{
                border: '2px solid',
                borderColor: paymentMethod === 'transfer' ? 'primary.main' : 'divider',
                borderRadius: 2,
                p: 2,
                cursor: 'pointer',
                transition: 'all 0.2s',
                '&:hover': {
                  borderColor: 'primary.main',
                  bgcolor: 'action.hover',
                },
              }}
              onClick={() => setPaymentMethod('transfer')}
            >
              <FormControlLabel
                value="transfer"
                control={<Radio />}
                label={
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <AccountBalance />
                    <Typography variant="body1" sx={{ fontWeight: 500 }}>
                      Transfer Bancar
                    </Typography>
                  </Box>
                }
              />

              {paymentMethod === 'transfer' && (
                <Box sx={{ mt: 2, pl: 4 }}>
                  <TextField
                    fullWidth
                    label="IBAN"
                    value={iban}
                    onChange={(e) => setIban(e.target.value)}
                    placeholder="RO49 AAAA 1B31 0075 9384 0000"
                    error={!!errors.iban}
                    helperText={errors.iban || 'Introdu contul IBAN de pe care vei efectua transferul'}
                  />
                </Box>
              )}
            </Box>
          </Box>
        </RadioGroup>
      </DialogContent>

      <DialogActions sx={{ p: 3, gap: 1 }}>
        <Button onClick={handleClose} disabled={processing}>
          Anulează
        </Button>
        <Button
          variant="contained"
          onClick={handlePayment}
          disabled={processing}
          startIcon={processing && <CircularProgress size={20} />}
          sx={{ minWidth: 150 }}
        >
          {processing ? 'Procesare...' : `Plătește ${formatCurrency(amount)}`}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
