import { Box, Chip, MenuItem, Typography } from "@mui/material";
import { doc, getDoc } from "firebase/firestore";
import { useEffect, useState } from "react";
import { firedb } from "../../service/firebase/firebase_service";
import { markAsReadService } from "../../service/notification_service";
import { useNavigate } from "react-router-dom";

interface NotificationItemProps {
  item: {
    id: string;
    type: "LEAVE_REQUEST" | "LEAVE_RESPONSE";
    isRead: boolean;
    dateAdded: Date;
    dateUpdated: Date;
    managerId: string;
    employeeId: string;
    leaveRequestId: string;
  };
  handleCloseMenu: () => void;
}

export const NotificationItem = ({ item, handleCloseMenu }: NotificationItemProps) => {
  const [title, setTitle] = useState("Leave request update");
  const [response, setResponse] = useState("No response available");
  const [leaveTypeName, setLeaveTypeName] = useState<string>("Leave type unavailable");

  // ^ INIT
  const nav = useNavigate();

  useEffect(() => {
    const loadLeaveRequest = async () => {
      if (!item.leaveRequestId) return;

      try {
        const requestRef = doc(firedb, "leaverequest", item.leaveRequestId);
        const requestSnap = await getDoc(requestRef);

        if (!requestSnap.exists()) {
          setTitle("Leave request update");
          setResponse("No response available");
          setLeaveTypeName("Leave type unavailable");
          return;
        }

        const requestData = requestSnap.data();
        const status = requestData?.status?.toString()?.toUpperCase() ?? "";
        const requestResponse = requestData?.response ?? "No response provided";
        const leaveTypeId = requestData?.leaveTypeId;

        setResponse(requestResponse);

        if (status === "APPROVED") {
          setTitle("Leave approved");
        } else if (status === "REJECTED") {
          setTitle("Leave rejected");
        } else if (status === "PENDING") {
          setTitle("Leave request pending");
        } else {
          setTitle("Leave request update");
        }

        if (leaveTypeId) {
          const leaveTypeRef = doc(firedb, "leavetype", leaveTypeId);
          const leaveTypeSnap = await getDoc(leaveTypeRef);
          if (leaveTypeSnap.exists()) {
            const leaveTypeData = leaveTypeSnap.data();
            setLeaveTypeName(leaveTypeData?.type ?? "Leave type unavailable");
          } else {
            setLeaveTypeName("Leave type unavailable");
          }
        } else {
          setLeaveTypeName("Leave type unavailable");
        }
      } catch (error) {
        console.error("Failed to load leave request for notification:", error);
      }
    };

    loadLeaveRequest();
  }, [item.leaveRequestId]);

  const formatDate = (value: Date) => {
    if (!value) return "";
    return value.toLocaleString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  // ^ FUNCTIONS
  const markAsRead = async (id: string) => {
    await markAsReadService(id);
  }
  const navigate = () => {
    nav("/employee/requests");
  }

  return (
    <MenuItem
      onClick={
        () => {
          handleCloseMenu();
          markAsRead(item.id);
          navigate();
        }
      }
      sx={{
        flexDirection: "column",
        alignItems: "flex-start",
        py: 2,
        px: 2,
        mb: 1,
        borderRadius: 2,
        backgroundColor: item.isRead ? "inherit" : "#EEF6FF",
        boxShadow: item.isRead ? "none" : "0 8px 20px rgba(0, 0, 0, 0.06)",
        transition: "background-color 0.2s ease, box-shadow 0.2s ease",
        "&:hover": {
          backgroundColor: item.isRead ? "action.hover" : "#D9EEFF",
        },
      }}
    >
      <Box sx={{ display: "flex", width: "100%", justifyContent: "space-between", alignItems: "flex-start", gap: 1, mb: 1 }}>
        <Typography sx={{ fontWeight: item.isRead ? 700 : 800, color: item.isRead ? "text.primary" : "primary.main" }}>
          {title}
        </Typography>
        {!item.isRead && <Chip label="NEW" size="small" color="error" sx={{ fontWeight: 700 }} />}
      </Box>
      <Typography color="text.secondary" variant="body2" sx={{ mb: 0.5 }}>
        Type: {leaveTypeName}
      </Typography>
      <Typography color="text.secondary" variant="body2" sx={{ mb: 0.5 }}>
        {response}
      </Typography>
      <Typography variant="caption" color="text.disabled">
        {formatDate(item.dateAdded)}
      </Typography>
    </MenuItem>
  );
};