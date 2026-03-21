import React, { useState } from 'react';
import { Outlet, Link, useNavigate } from 'react-router';
import {
  AppBar,
  Toolbar,
  Typography,
  Box,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  IconButton,
  Avatar,
  Menu,
  MenuItem,
  useMediaQuery,
  useTheme,
  BottomNavigation,
  BottomNavigationAction,
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import HomeIcon from '@mui/icons-material/Home';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import PersonIcon from '@mui/icons-material/Person';
import DashboardIcon from '@mui/icons-material/Dashboard';
import BarChartIcon from '@mui/icons-material/BarChart';
import AnalyticsIcon from '@mui/icons-material/Analytics';
import LogoutIcon from '@mui/icons-material/Logout';
import { useAuth } from '../context/AuthContext';

const drawerWidth = 240;

export const DashboardLayout: React.FC = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const getUserMenuItems = () => {
    const items = [
      { label: 'Acasă', path: '/', icon: <HomeIcon /> },
      { label: 'Cluburi', path: '/clubs', icon: <CalendarMonthIcon /> },
      { label: 'Profil', path: '/profile', icon: <PersonIcon /> },
    ];

    if (user?.role === 'clubAdmin') {
      items.push(
        { label: 'Dashboard Admin', path: '/admin', icon: <DashboardIcon /> },
        { label: 'Rezervări', path: '/admin/bookings', icon: <CalendarMonthIcon /> },
        { label: 'Venituri', path: '/admin/revenue', icon: <BarChartIcon /> },
        { label: 'Analiză Avansată', path: '/admin/analytics', icon: <AnalyticsIcon /> }
      );
    }

    if (user?.role === 'staff') {
      items.push({ label: 'Dashboard Staff', path: '/staff', icon: <DashboardIcon /> });
    }

    return items;
  };

  const menuItems = getUserMenuItems();

  const drawer = (
    <Box>
      <Toolbar>
        <Typography
          variant="h6"
          sx={{
            fontFamily: 'Sancreek, cursive',
            color: 'primary.dark',
            fontSize: '1.5rem',
          }}
        >
          QuickCourt
        </Typography>
      </Toolbar>
      <List>
        {menuItems.map((item) => (
          <ListItem key={item.path} disablePadding>
            <ListItemButton component={Link} to={item.path}>
              <ListItemIcon>{item.icon}</ListItemIcon>
              <ListItemText primary={item.label} />
            </ListItemButton>
          </ListItem>
        ))}
      </List>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      <AppBar
        position="fixed"
        sx={{
          width: { md: `calc(100% - ${drawerWidth}px)` },
          ml: { md: `${drawerWidth}px` },
          bgcolor: 'primary.dark',
        }}
      >
        <Toolbar>
          {isMobile && (
            <IconButton
              color="inherit"
              edge="start"
              onClick={handleDrawerToggle}
              sx={{ mr: 2 }}
            >
              <MenuIcon />
            </IconButton>
          )}
          
          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            {user?.role === 'clubAdmin' && 'Admin Dashboard'}
            {user?.role === 'staff' && 'Staff Dashboard'}
            {user?.role === 'user' && 'QuickCourt'}
          </Typography>

          <IconButton onClick={handleMenuOpen}>
            <Avatar sx={{ bgcolor: 'secondary.main' }}>
              {user?.name.charAt(0)}
            </Avatar>
          </IconButton>
          
          <Menu
            anchorEl={anchorEl}
            open={Boolean(anchorEl)}
            onClose={handleMenuClose}
          >
            <MenuItem disabled>
              <Typography variant="body2">{user?.name}</Typography>
            </MenuItem>
            <MenuItem disabled>
              <Typography variant="caption" color="text.secondary">
                {user?.email}
              </Typography>
            </MenuItem>
            <MenuItem onClick={handleLogout}>
              <ListItemIcon>
                <LogoutIcon fontSize="small" />
              </ListItemIcon>
              Deconectare
            </MenuItem>
          </Menu>
        </Toolbar>
      </AppBar>

      {!isMobile && (
        <Drawer
          variant="permanent"
          sx={{
            width: drawerWidth,
            flexShrink: 0,
            '& .MuiDrawer-paper': {
              width: drawerWidth,
              boxSizing: 'border-box',
            },
          }}
        >
          {drawer}
        </Drawer>
      )}

      {isMobile && (
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={handleDrawerToggle}
          ModalProps={{ keepMounted: true }}
          sx={{
            '& .MuiDrawer-paper': { width: drawerWidth },
          }}
        >
          {drawer}
        </Drawer>
      )}

      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: 3,
          width: { md: `calc(100% - ${drawerWidth}px)` },
          mt: 8,
          mb: isMobile ? 7 : 0,
        }}
      >
        <Outlet />
      </Box>

      {isMobile && (
        <BottomNavigation
          showLabels
          sx={{
            position: 'fixed',
            bottom: 0,
            left: 0,
            right: 0,
            borderTop: 1,
            borderColor: 'divider',
          }}
        >
          <BottomNavigationAction
            label="Acasă"
            icon={<HomeIcon />}
            onClick={() => navigate('/')}
          />
          <BottomNavigationAction
            label="Cluburi"
            icon={<CalendarMonthIcon />}
            onClick={() => navigate('/clubs')}
          />
          <BottomNavigationAction
            label="Profil"
            icon={<PersonIcon />}
            onClick={() => navigate('/profile')}
          />
          {user?.role === 'clubAdmin' && (
            <BottomNavigationAction
              label="Admin"
              icon={<DashboardIcon />}
              onClick={() => navigate('/admin')}
            />
          )}
        </BottomNavigation>
      )}
    </Box>
  );
};