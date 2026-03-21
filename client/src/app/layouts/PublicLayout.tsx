import React from "react";
import { Outlet } from "react-router";
import { Box } from "@mui/material";
import { AppTopbar } from "../components";

export const PublicLayout: React.FC = () => {
  return (
    <Box sx={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
      <AppTopbar />

      <Box component="main" sx={{ flexGrow: 1 }}>
        <Outlet />
      </Box>

      <Box
        component="footer"
        sx={{
          py: 3,
          px: 2,
          mt: "auto",
          bgcolor: "grey.200",
          textAlign: "center",
        }}
      ></Box>
    </Box>
  );
};
