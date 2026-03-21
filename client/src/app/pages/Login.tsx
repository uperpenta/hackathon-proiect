import React, { useEffect } from "react";
import { Box, Container, Paper, Typography, Button } from "@mui/material";
import GoogleIcon from "@mui/icons-material/Google";
import { useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext";
import { getDefaultRouteForRole } from "../utils/navigation";

export const Login: React.FC = () => {
  const { login, isAuthenticated, user, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && isAuthenticated && user) {
      navigate(getDefaultRouteForRole(user.role), { replace: true });
    }
  }, [isAuthenticated, loading, navigate, user]);

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        bgcolor: "background.default",
      }}
    >
      <Container maxWidth="sm">
        <Paper
          elevation={3}
          sx={{ p: 6, textAlign: "center", borderRadius: 3 }}
        >
          <Typography
            variant="h3"
            gutterBottom
            sx={{ fontFamily: "Sanchez", color: "primary.dark", mb: 2 }}
          >
            QuickCourt
          </Typography>

          <Typography variant="h6" color="text.secondary" sx={{ mb: 4 }}>
            Rezerva terenuri de padel simplu si rapid
          </Typography>

          <Button
            variant="contained"
            size="large"
            startIcon={<GoogleIcon />}
            onClick={() => login()}
            disabled={loading}
            sx={{
              bgcolor: "white",
              color: "text.primary",
              border: 1,
              borderColor: "divider",
              py: 1.5,
              px: 4,
              "&:hover": { bgcolor: "grey.100" },
            }}
          >
            {loading ? "Se verifica sesiunea..." : "Continua cu Google"}
          </Button>

          <Typography
            variant="caption"
            display="block"
            sx={{ mt: 4, color: "text.secondary" }}
          >
            Autentificarea este necesara pentru a face rezervari
          </Typography>
        </Paper>
      </Container>
    </Box>
  );
};
