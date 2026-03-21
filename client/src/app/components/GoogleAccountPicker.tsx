import React from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  List,
  ListItem,
  ListItemButton,
  ListItemAvatar,
  ListItemText,
  Avatar,
  Typography,
} from '@mui/material';
import { mockGoogleAccounts, type MockGoogleAccount } from '../api/auth';

interface GoogleAccountPickerProps {
  open: boolean;
  onClose: () => void;
  onSelectAccount: (account: MockGoogleAccount) => void;
}

export const GoogleAccountPicker: React.FC<GoogleAccountPickerProps> = ({ 
  open, 
  onClose, 
  onSelectAccount 
}) => {
  const getRoleLabel = (role: string) => {
    switch (role) {
      case 'clubAdmin':
        return 'Club Admin';
      case 'staff':
        return 'Staff';
      default:
        return 'User';
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle>
        <Typography variant="h6">Choose an account</Typography>
        <Typography variant="body2" color="text.secondary">
          to continue to QuickCourt
        </Typography>
      </DialogTitle>
      <DialogContent>
        <List sx={{ pt: 0 }}>
          {mockGoogleAccounts.map((account) => (
            <ListItem key={account.id} disablePadding>
              <ListItemButton onClick={() => onSelectAccount(account)}>
                <ListItemAvatar>
                  <Avatar sx={{ bgcolor: 'primary.main' }}>
                    {account.name.charAt(0)}
                  </Avatar>
                </ListItemAvatar>
                <ListItemText
                  primary={account.name}
                  secondary={
                    <>
                      {account.email}
                      <Typography component="span" variant="caption" display="block" color="primary">
                        ({getRoleLabel(account.role)})
                      </Typography>
                    </>
                  }
                />
              </ListItemButton>
            </ListItem>
          ))}
        </List>
      </DialogContent>
    </Dialog>
  );
};
