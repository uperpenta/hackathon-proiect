import React from "react";
import {
  Box,
  Typography,
  Button,
  Container,
  Card,
  CardContent,
} from "@mui/material";
import { useNavigate } from "react-router";
import SportsTennisIcon from "@mui/icons-material/SportsTennis";
import EventAvailableIcon from "@mui/icons-material/EventAvailable";
import GroupsIcon from "@mui/icons-material/Groups";
import { motion } from "motion/react";
import auroraImg from "../../../assets/Aurora-19.png";

const MotionBox = motion.create(Box);
const MotionCard = motion.create(Card);

export const Home: React.FC = () => {
  const navigate = useNavigate();

  const features = [
    {
      icon: (
        <SportsTennisIcon sx={{ fontSize: 60, color: "primary.main", mb: 2 }} />
      ),
      title: "Cele Mai Bune Cluburi",
      description:
        "Acces la cele mai moderne și bine întreținute cluburi de padel din România",
      delay: 0.1,
    },
    {
      icon: (
        <EventAvailableIcon
          sx={{ fontSize: 60, color: "secondary.main", mb: 2 }}
        />
      ),
      title: "Rezervare Rapidă",
      description:
        "Procesul simplu de booking în doar câteva clickuri, oricând și oriunde",
      delay: 0.2,
    },
    {
      icon: <GroupsIcon sx={{ fontSize: 60, color: "primary.light", mb: 2 }} />,
      title: "Rezervări de Grup",
      description:
        "Creează rezervări de grup și invită prietenii să se alăture",
      delay: 0.3,
    },
  ];

  return (
    <Box>
      <MotionBox
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6 }}
        sx={{
          color: "white",
          py: 12,
          textAlign: "center",
          backgroundImage: `linear-gradient(rgba(0,40,80,0.55), rgba(0,40,80,0.55)), url(${auroraImg})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
        }}
      >
        <Container maxWidth="lg">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            
          >
            <Typography variant="h2" gutterBottom>
              Descoperă și Rezervă Terenuri de Padel
            </Typography>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
          >
            <Typography variant="h6" sx={{ mb: 4, opacity: 0.9 }}>
              Platformă simplă și rapidă pentru rezervări de terenuri de padel
              în România
            </Typography>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, delay: 0.6 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <Button
              variant="contained"
              color="secondary"
              size="large"
              onClick={() => navigate("/clubs")}
              sx={{ px: 6, py: 1.5 }}
            >
              Explorează Cluburi
            </Button>
          </motion.div>
        </Container>
      </MotionBox>

      <Container maxWidth="lg" sx={{ py: 8 }}>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.8 }}
        >
          <Typography
            variant="h4"
            textAlign="center"
            gutterBottom
            sx={{ mb: 6 }}
          >
            De ce QuickCourt?
          </Typography>
        </motion.div>

        <Box
          sx={{
            display: "flex",
            flexDirection: { xs: "column", sm: "row" },
            gap: 4,
          }}
        >
          {features.map((feature, idx) => (
            <Box key={idx} sx={{ flex: 1 }}>
              <MotionCard
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.8 + feature.delay }}
                whileHover={{
                  scale: 1.05,
                  boxShadow: "0 8px 24px rgba(0,93,143,0.15)",
                }}
                sx={{ height: "100%", textAlign: "center", p: 2 }}
              >
                {feature.icon}
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    {feature.title}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {feature.description}
                  </Typography>
                </CardContent>
              </MotionCard>
            </Box>
          ))}
        </Box>
      </Container>
    </Box>
  );
};
