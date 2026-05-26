import React from "react";
import { useNavigate } from "react-router-dom";
import { Box, Button, Typography } from "@mui/material";

const NotFoundPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        px: 3,
        py: 5,
        bgcolor: "background.default",
      }}
    >
      <Box sx={{ textAlign: "center", maxWidth: 520 }}>
        <Typography variant="h1" component="h1" gutterBottom sx={{ fontSize: { xs: 72, sm: 96 }, fontWeight: 700 }}>
          404
        </Typography>
        <Typography variant="h5" gutterBottom>
          Oops! The page you are looking for does not exist.
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
          It looks like the address is incorrect or the page has been moved.
        </Typography>

        <Box sx={{ display: "flex", justifyContent: "center", gap: 2, flexWrap: "wrap" }}>
          <Button variant="contained" onClick={() => navigate(-1)}>
            Back
          </Button>
          <Button variant="outlined" onClick={() => navigate("/")}>
            Login
          </Button>
        </Box>
      </Box>
    </Box>
  );
};

export default NotFoundPage;
