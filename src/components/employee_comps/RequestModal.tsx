import {
  Box,
  Button,
  MenuItem,
  Modal,
  Stack,
  TextField,
  Typography
} from "@mui/material";
import React, { useState } from "react";
import { type Employee, type LeaveType } from "../../hooks/useEmployee";
import { submitRequestService } from "../../service/leave_request_service";

export const RequestModal = ({
  employee,
  leaveTypes,
  modalOpen,
  handleCloseModal,
}: {
  employee: Employee | null;
  leaveTypes: LeaveType[];
  modalOpen: boolean;
  handleCloseModal: () => void;
}) => {
  const [formData, setFormData] = useState({
    leaveType: leaveTypes[0]?.id || "",
    startDate: "",
    endDate: "",
    reason: "",
  });
  const [message, setMessage] = useState<{ text: string; type: "success" | "error" | "" }>({
    text: "",
    type: "",
  });
  const [numberOfDays, setNumberOfDays] = useState<number | null>(null);

  // Helpers
  const toInputDate = (d: Date) => d.toISOString().split("T")[0];
  const isWeekend = (date: Date) => {
    const day = date.getUTCDay();
    return day === 0 || day === 6;
  };

  const addBusinessDays = (date: Date, days: number) => {
    const result = new Date(date);
    let added = 0;
    while (added < days) {
      result.setUTCDate(result.getUTCDate() + 1);
      if (!isWeekend(result)) {
        added++;
      }
    }
    return result;
  };

  const countBusinessDays = (start: Date, end: Date) => {
    let count = 0;
    const current = new Date(start);
    while (current <= end) {
      if (!isWeekend(current)) count++;
      current.setUTCDate(current.getUTCDate() + 1);
    }
    return count;
  };

  const today = new Date();
  const endOfYear = new Date(today.getUTCFullYear(), 11, 31);

  // Start date rules
  const minStartDate = addBusinessDays(today, 1);
  const maxStartDate = endOfYear;

  // End date rules
  let minEndDate: Date | undefined;
  let maxEndDate: Date | undefined;
  if (formData.startDate) {
    const start = new Date(formData.startDate);
    minEndDate = addBusinessDays(start, 1);
    const balance = employee?.leaveBalance ?? 0;
    maxEndDate = addBusinessDays(start, balance - 1);
    if (maxEndDate > endOfYear) maxEndDate = endOfYear;
  }

  const handleFormChange = (field: keyof typeof formData, value: string) => {
    if (field === "startDate" || field === "endDate") {
      const chosen = new Date(value);
      if (isWeekend(chosen)) {
        setMessage({ text: "Weekends cannot be selected", type: "error" });
        return;
      }
    }
    setFormData((prev) => ({ ...prev, [field]: value }));

    if (field === "endDate" && formData.startDate && value) {
      const start = new Date(formData.startDate);
      const end = new Date(value);
      setNumberOfDays(countBusinessDays(start, end));
    }
  };

  // Submit
  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!formData.leaveType || !formData.startDate || !formData.endDate || !formData.reason || !numberOfDays) {
      setMessage({ text: "Please complete all fields to continue", type: "error" });
      return;
    }

    if (employee && numberOfDays > (employee.leaveBalance ?? 0)) {
      setMessage({ text: "Requested days exceed your leave balance", type: "error" });
      return;
    }

    const startUTC = new Date(formData.startDate + "T00:00:00Z");
    const endUTC = new Date(formData.endDate + "T00:00:00Z");

    console.log("data:", {
      ...formData,
      startDate: startUTC,
      endDate: endUTC,
      numberOfDays,
    });

    try {
      const res = await submitRequestService(
        employee?.id ?? "",
        formData.reason,
        formData.leaveType,
        numberOfDays,
        startUTC,
        endUTC
      );

      if (res?.error) {
        setMessage({ text: "Something went wrong, please try again", type: "error" });
        return;
      }

      setMessage({ text: "Your leave request has been submitted.", type: "success" });
      setFormData({
        leaveType: leaveTypes[0]?.id || "",
        startDate: "",
        endDate: "",
        reason: "",
      });
      setNumberOfDays(null);

      window.setTimeout(() => {
        handleCloseModal();
        setMessage({ text: "", type: "" });
      }, 1200);
    } catch (error) {
      console.error(error);
      setMessage({ text: "Something went wrong, please try again later!", type: "error" });
    }
  };

  return (
    <Modal open={modalOpen} onClose={handleCloseModal}>
      <Box component="form" onSubmit={handleSubmit} sx={modalStyle}>
        <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>
          Request leave
        </Typography>
        <Stack spacing={2}>
          <TextField
            label="Leave type"
            select
            value={formData.leaveType}
            onChange={(event) => handleFormChange("leaveType", event.target.value)}
          >
            {leaveTypes.map((leaveType) => (
              <MenuItem key={leaveType.id} value={leaveType.id}>
                {leaveType.type}
              </MenuItem>
            ))}
          </TextField>

          {/* DATES */}
          <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
            <TextField
              label="Start date"
              type="date"
              value={formData.startDate}
              onChange={(event) => handleFormChange("startDate", event.target.value)}
              InputLabelProps={{ shrink: true }}
              fullWidth
              inputProps={{
                min: toInputDate(minStartDate),
                max: toInputDate(maxStartDate),
              }}
            />
            <TextField
              label="End date"
              type="date"
              value={formData.endDate}
              onChange={(event) => handleFormChange("endDate", event.target.value)}
              InputLabelProps={{ shrink: true }}
              fullWidth
              disabled={!formData.startDate}
              inputProps={{
                min: minEndDate ? toInputDate(minEndDate) : undefined,
                max: maxEndDate ? toInputDate(maxEndDate) : undefined,
              }}
            />
          </Stack>

          {numberOfDays !== null && (
            <Typography sx={{ fontWeight: 600 }}>
              Number of business days: {numberOfDays}
            </Typography>
          )}

          <TextField
            label="Reason"
            value={formData.reason}
            onChange={(event) => handleFormChange("reason", event.target.value)}
            multiline
            rows={4}
          />

          {message.text && (
            <Typography
              sx={{
                fontWeight: 600,
                color: message.type === "success" ? "success.main" : "error.main",
              }}
            >
              {message.text}
            </Typography>
          )}

          <Stack direction="row" justifyContent="flex-end" spacing={2} sx={{ pt: 1 }}>
            <Button onClick={handleCloseModal} sx={{ textTransform: "none" }}>
              Cancel
            </Button>
            <Button
              type="submit"
              variant="contained"
              sx={{ backgroundColor: primaryColor, textTransform: "none" }}
            >
              Submit request
            </Button>
          </Stack>
        </Stack>
      </Box>
    </Modal>
  );
};

const primaryColor = "#ff7300";
const modalStyle = {
  position: "absolute",
  top: "50%",
  left: "50%",
  transform: "translate(-50%, -50%)",
  width: { xs: "92%", sm: 520 },
  bgcolor: "background.paper",
  borderRadius: 3,
  boxShadow: 24,
  p: 4,
};

