import { useState, type MouseEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import {
  AppBar,
  Avatar,
  Box,
  Button,
  Chip,
  Drawer,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Menu,
  MenuItem,
  Toolbar,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
import LogoutIcon from "@mui/icons-material/Logout";
import { useAuth } from "../context/AuthContext";
import {
  getDefaultRouteForRole,
  getNavigationItems,
} from "../utils/navigation";

const getRoleLabel = (role?: string) => {
  switch (role) {
    case "clubAdmin":
      return "Admin Club";
    case "staff":
      return "Staff";
    case "user":
      return "Utilizator";
    default:
      return "";
  }
};

export const AppTopbar = () => {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [menuAnchor, setMenuAnchor] = useState<null | HTMLElement>(null);
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated, user, logout } = useAuth();

  const navItems = getNavigationItems(user?.role);

  const handleDrawerToggle = () => {
    setDrawerOpen((prev) => !prev);
  };

  const handleMenuOpen = (event: MouseEvent<HTMLElement>) => {
    setMenuAnchor(event.currentTarget);
  };

  const handleMenuClose = () => {
    setMenuAnchor(null);
  };

  const handleLogout = async () => {
    handleMenuClose();
    await logout();
    navigate("/login");
  };

  const isActivePath = (path: string) => {
    if (path === "/") {
      return location.pathname === "/";
    }

    return (
      location.pathname === path || location.pathname.startsWith(`${path}/`)
    );
  };

  return (
    <>
      <AppBar position="sticky" sx={{ bgcolor: "primary.dark" }}>
        <Toolbar sx={{ gap: 2 }}>
          {isMobile && (
            <IconButton
              color="inherit"
              edge="start"
              onClick={handleDrawerToggle}
            >
              <MenuIcon />
            </IconButton>
          )}

          <Typography
            variant="h6"
            component={Link}
            to={isAuthenticated ? getDefaultRouteForRole(user?.role) : "/"}
            sx={{
              fontFamily: "Sanchez",
              textDecoration: "none",
              color: "inherit",
              fontSize: "1.5rem",
              flexShrink: 0,
            }}
          >
            QuickCourt
          </Typography>

          {!isMobile && (
            <Box
              sx={{
                display: "flex",
                gap: 1,
                flexGrow: 1,
                ml: 2,
                flexWrap: "wrap",
              }}
            >
              {navItems.map((item) => (
                <Button
                  key={item.path}
                  component={Link}
                  to={item.path}
                  color="inherit"
                  variant={isActivePath(item.path) ? "outlined" : "text"}
                  sx={{
                    borderColor: isActivePath(item.path)
                      ? "rgba(255,255,255,0.45)"
                      : "transparent",
                  }}
                >
                  {item.label}
                </Button>
              ))}
            </Box>
          )}

          {!isAuthenticated ? (
            <Button
              variant="contained"
              color="secondary"
              onClick={() => navigate("/login")}
            >
              Autentificare
            </Button>
          ) : (
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              {!isMobile && user?.role && (
                <Chip
                  label={getRoleLabel(user.role)}
                  size="small"
                  sx={{
                    bgcolor: "rgba(255,255,255,0.12)",
                    color: "white",
                  }}
                />
              )}
              <IconButton color="inherit" onClick={handleMenuOpen}>
                <Avatar
                  sx={{
                    bgcolor: "secondary.main",
                    color: "primary.dark",
                    fontWeight: 700,
                  }}
                >
                  {user?.name?.charAt(0).toUpperCase()}
                </Avatar>
              </IconButton>
            </Box>
          )}
        </Toolbar>
      </AppBar>

      <Drawer anchor="left" open={drawerOpen} onClose={handleDrawerToggle}>
        <Box
          sx={{ width: 280 }}
          role="presentation"
          onClick={handleDrawerToggle}
        >
          <Box sx={{ px: 2.5, py: 2 }}>
            <Typography
              variant="h6"
              component={Link}
              to="/"
              sx={{
                fontFamily: "Sanchez",
                textDecoration: "none",
                color: "primary.dark",
                fontSize: "1.5rem",
              }}
            >
              QuickCourt
            </Typography>
            {isAuthenticated && user && (
              <Box sx={{ mt: 1.5 }}>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                  {user.name}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {user.email}
                </Typography>
              </Box>
            )}
          </Box>

          <List>
            {navItems.map((item) => (
              <ListItem key={item.path} disablePadding>
                <ListItemButton
                  component={Link}
                  to={item.path}
                  selected={isActivePath(item.path)}
                >
                  <ListItemText primary={item.label} />
                </ListItemButton>
              </ListItem>
            ))}
            {!isAuthenticated && (
              <ListItem disablePadding>
                <ListItemButton component={Link} to="/login">
                  <ListItemText primary="Autentificare" />
                </ListItemButton>
              </ListItem>
            )}
          </List>
        </Box>
      </Drawer>

      <Menu
        anchorEl={menuAnchor}
        open={Boolean(menuAnchor)}
        onClose={handleMenuClose}
      >
        <MenuItem
          onClick={() => {
            handleMenuClose();
            navigate("/profile");
          }}
        >
          Profil
        </MenuItem>
        {user?.role === "clubAdmin" && (
          <MenuItem
            onClick={() => {
              handleMenuClose();
              navigate("/admin");
            }}
          >
            Admin Dashboard
          </MenuItem>
        )}
        {user?.role === "staff" && (
          <MenuItem
            onClick={() => {
              handleMenuClose();
              navigate("/staff");
            }}
          >
            Staff Dashboard
          </MenuItem>
        )}
        <MenuItem onClick={handleLogout}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <LogoutIcon fontSize="small" />
            <span>Deconectare</span>
          </Box>
        </MenuItem>
      </Menu>
    </>
  );
};
