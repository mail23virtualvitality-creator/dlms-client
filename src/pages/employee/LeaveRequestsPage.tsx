import {
    Box,
    Button,
    Stack,
    Typography
} from "@mui/material";
import React from "react";
import { useNavigate } from "react-router-dom";
import { EmployeeRequestCard } from "../../components/employee_comps/EmployeeRequestCard";
import { useEmployee } from "../../hooks/useEmployee";

const LeaveRequestsPage: React.FC = () => {

  // ^ INIT
  const navigate = useNavigate();
  const { leaveRequests } = useEmployee();

  return (
    <Box className="container py-4" sx={{ minHeight: "100vh", backgroundColor: "#ffffff" }}>
      <Box className="d-flex justify-content-between align-items-center mb-4">
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 700, color: "#111111" }}>
            My leave requests
          </Typography>
          <Typography color="text.secondary" sx={{ mt: 1 }}>
            All requests you have submitted from the employee dashboard.
          </Typography>
        </Box>
        <Button
          variant="outlined"
          onClick={() => navigate("/employee")}
          sx={{ textTransform: "none", color: "#111111", borderColor: "#dddddd" }}
        >
          Back to dashboard
        </Button>
      </Box>

      <Stack spacing={3}>
        {
          leaveRequests
            .map(
              (req) => (
                <EmployeeRequestCard 
                  key={req.id}
                  req={req}
                />
              )
            )
        }
      </Stack>
    </Box>
  );
};

export default LeaveRequestsPage;


