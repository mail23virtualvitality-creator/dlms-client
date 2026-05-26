import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline";
import LogoutIcon from "@mui/icons-material/Logout";
import PersonIcon from "@mui/icons-material/Person";
import {
    Avatar,
    Box,
    Button,
    Card,
    CardContent,
    Divider,
    IconButton,
    List,
    Menu,
    Stack,
    Typography
} from "@mui/material";
import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { BadgedNotiBtn } from "../../components/employee_comps/BadgedNotiBtn";
import { NotificationItem } from "../../components/employee_comps/NotificationItem";
import { RecentReqTab } from "../../components/employee_comps/RecentReqTab";
import { RequestModal } from "../../components/employee_comps/RequestModal";
import { useAuth } from "../../context/AuthContext";
import { useEmployee } from "../../hooks/useEmployee";

const primaryColor = "#ff7300";
const secondaryColor = "#f3f4f6";
const accentColor = "#111111";



const Dashboard: React.FC = () => {

  // ^ INIT
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  // ^ STATES
  const [menuAnchor, setMenuAnchor] = useState<null | HTMLElement>(null);
  const [modalOpen, setModalOpen] = useState(false);
  // ^ HOOK
  const emp = useEmployee();
  const notifications = emp.notifications;

  // ^ MEMO
  const userName = useMemo(
    () => emp.employee?.name ?? "Employee",
    [emp.employee],
  );

  const handleOpenMenu = (event: React.MouseEvent<HTMLElement>) => {
    setMenuAnchor(event.currentTarget);
  };

  const handleCloseMenu = () => {
    setMenuAnchor(null);
  };

  const handleOpenModal = () => {
    setModalOpen(true);
  }

  const handleCloseModal = () => {
    setModalOpen(false);
  };

  if (!user) {
    return null;
  }

  return (
    <Box
      className="container py-4"
      sx={{ backgroundColor: "#ffffff", minHeight: "100vh" }}
    >
      <Box
        className="rounded-4 shadow-sm p-4"
        sx={{ backgroundColor: secondaryColor, border: "1px solid #e6e6e6" }}
      >
        <Stack
          direction={{ xs: "column", md: "row" }}
          justifyContent="space-between"
          alignItems={{ xs: "flex-start", md: "center" }}
          spacing={3}
        >
          <Stack direction="row" spacing={3} alignItems="center">
            <Avatar sx={{ bgcolor: primaryColor, width: 72, height: 72 }}>
              <PersonIcon sx={{ fontSize: 36, color: "#ffffff" }} />
            </Avatar>
            <Box>
              <Typography
                variant="h4"
                sx={{ color: accentColor, fontWeight: 700, mb: 0.5 }}
              >
                Hi, {userName}
              </Typography>
              <Typography sx={{ color: "#555555" }}>
                Email: <b>{emp.employee?.email}</b>
              </Typography>
              <Typography sx={{ color: "#555555" }}>
                Department: <b>{emp.department?.name || "General"}</b>
              </Typography>
              <Typography sx={{ color: "#888888", mt: 1 }}>
                {emp.employee?.employeeId ? `ID: ${emp.employee?.employeeId}` : "Employee profile"}
              </Typography>
            </Box>
          </Stack>

          <Stack direction="row" spacing={2} className="flex-wrap">
            <BadgedNotiBtn
              handleOpenMenu={handleOpenMenu}
            />
            <Button
              variant="outlined"
              onClick={() => navigate("/employee/requests")}
              sx={{
                textTransform: "none",
                borderColor: accentColor,
                color: accentColor,
              }}
            >
              Leave requests
            </Button>
            <Button
              variant="contained"
              startIcon={<AddCircleOutlineIcon />}
              onClick={handleOpenModal}
              sx={{
                textTransform: "none",
                backgroundColor: accentColor,
                color: "#ffffff",
                '&:hover': { backgroundColor: "#000000" },
              }}
            >
              Request leave
            </Button>
            <IconButton
              onClick={logout}
              sx={{ bgcolor: "#ffffff", border: "1px solid #e0e0e0" }}
            >
              <LogoutIcon sx={{ color: accentColor }} />
            </IconButton>
          </Stack>
        </Stack>
      </Box>

      <Box className="row gy-4 mt-4">
        <Box className="col-md-4">
          <Card sx={{ borderRadius: 3, border: "1px solid #f0f0f0" }}>
            <CardContent>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>
                Quick stats
              </Typography>
              <Stack spacing={2}>
                <Box className="d-flex justify-content-between align-items-center">
                  <Typography color="text.secondary">Requests submitted</Typography>
                  <Typography sx={{ fontWeight: 700 }}>
                    {

                      emp
                        .leaveRequests
                        .length
                    }
                  </Typography>
                </Box>
                <Divider />
                <Box className="d-flex justify-content-between align-items-center">
                  <Typography color="text.secondary">Leave days left</Typography>
                  <Typography sx={{ fontWeight: 700 }}>
                    {emp.employee?.leaveBalance ? emp.employee?.leaveBalance : 0}
                  </Typography>
                </Box>
                <Divider />
                <Box className="d-flex justify-content-between align-items-center">
                  <Typography color="text.secondary">Pending approval</Typography>
                  <Typography sx={{ fontWeight: 700 }}>
                    {
                      emp
                        .leaveRequests
                        .filter(
                          (val) => val.status === "PENDING"
                        )
                        .length
                    }
                  </Typography>
                </Box>
              </Stack>
            </CardContent>
          </Card>
        </Box>

        <Box className="col-md-8">
          <Card sx={{ borderRadius: 3, border: "1px solid #f0f0f0" }}>
            <CardContent>
              <Box className="d-flex justify-content-between align-items-start mb-3">
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: 700 }}>
                    Recent leave requests
                  </Typography>
                  <Typography color="text.secondary" sx={{ mt: 0.5 }}>
                    A quick view of the latest requests you submitted.
                  </Typography>
                </Box>
                <Button
                  variant="outlined"
                  size="small"
                  onClick={() => navigate("/employee/requests")}
                  sx={{ textTransform: "none", borderColor: primaryColor, color: primaryColor }}
                >
                  View all
                </Button>
              </Box>

              <List>
                {
                  emp
                    .leaveRequests
                    .map((request) => (
                    <RecentReqTab
                      key={request.id}
                      req={request}
                    />
                  ))}
              </List>
            </CardContent>
          </Card>
        </Box>
      </Box>

      <Menu
        anchorEl={menuAnchor}
        open={Boolean(menuAnchor)}
        onClose={handleCloseMenu}
        PaperProps={{
          sx: {
            width: 340,
            borderRadius: 3,
            p: 1,
          },
        }}
      >
        <Box sx={{ px: 2, py: 1 }}>
          <Typography sx={{ fontWeight: 700 }}>Recent notifications</Typography>
          <Typography color="text.secondary" variant="body2">
            Latest updates for your account.
          </Typography>
        </Box>
        <Divider />
        {
          notifications.map(
            (item) => {
              return (
                <NotificationItem
                  key={item.id}
                  item={item}
                  handleCloseMenu={handleCloseMenu}
                />
              )
            }
          )
        }
        {notifications.length === 0 && (
          <Box sx={{ p: 2 }}>
            <Typography color="text.secondary">No notifications</Typography>
          </Box>
        )}
      </Menu>

      <RequestModal
        employee={emp.employee}
        leaveTypes={emp.leaveTypes}
        handleCloseModal={handleCloseModal}
        modalOpen={modalOpen}
      />

    </Box>
  );
};

export default Dashboard;
