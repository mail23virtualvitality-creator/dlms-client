/* eslint-disable @typescript-eslint/no-explicit-any */
import {
    Box,
    Card,
    CardContent,
    Chip,
    Typography
} from "@mui/material";
import { doc, getDoc } from "firebase/firestore";
import { useEffect, useState } from "react";
import type { LeaveRequest } from "../../hooks/useEmployee";
import { firedb } from "../../service/firebase/firebase_service";

export const EmployeeRequestCard = (
    {
        req
    }: {
        req: LeaveRequest
    }
) => {
    
    const [leaveType, setLeaveType] = useState<any | null>(null);

    useEffect(() => {

        if (req && req?.leaveTypeId) {
            const fetchData = async () => {
                // LeaveType
                const ltRef = doc(firedb, "leavetype", req.leaveTypeId);
                const ltSnap = await getDoc(ltRef);

                if (ltSnap.exists()) setLeaveType(ltSnap.data());
            };

            fetchData();
        }
    }, [req, req?.leaveTypeId]);

    const formatDate = (date: Date) => {
        if (!date) return "";
        return new Date(date).toLocaleDateString("en-GB", {
            day: "numeric",
            month: "short",
            year: "numeric",
        });
    };

    const getDateRange = () => {
        const start = formatDate(req.startDate);
        const end = req.endDate ? formatDate(req.endDate) : formatDate(req.startDate);
        return `${start} - ${end}`;
    };

    return (
        <>
            <Card
                key={req.id}
                className="shadow-sm"
                sx={{ borderRadius: 3, border: "1px solid #f0f0f0" }}
            >
                <CardContent>
                    <Box className="d-flex justify-content-between align-items-start flex-wrap gap-3">
                        <Box>
                            <Typography variant="h6" sx={{ fontWeight: 700 }}>
                                {leaveType?.type}
                            </Typography>
                            <Typography color="text.secondary" sx={{ mt: 0.5 }}>
                                {getDateRange()}
                            </Typography>
                            <Typography color="text.secondary" sx={{ mt: 0.5 }}>
                                {req.numberOfDays} day{req.numberOfDays !== 1 ? "s" : ""}
                            </Typography>
                            <Typography color="text.secondary" sx={{ mt: 0.5 }}>
                                Reason: {req.reason || "No reason provided"}
                            </Typography>
                            <Typography color="text.secondary" sx={{ mt: 1 }}>
                                Response: {req.response ? req.response : "No Response"}
                            </Typography>
                        </Box>
                        <Chip
                            label={req.status}
                            sx={{
                                bgcolor:
                                    req.status === "PENDING"
                                        ? "#fff4e5"
                                        : req.status === "APPROVED"
                                            ? "#eaf9f0"
                                            : "#ececec",
                                color:
                                    req.status === "PENDING"
                                        ? "#d86f00"
                                        : req.status === "APPROVED"
                                            ? "#147049"
                                            : "#555555",
                                fontWeight: 700,
                            }}
                        />
                    </Box>
                    <Typography color="text.secondary" sx={{ mt: 2, fontSize: 14 }}>
                        REQUEST ID: {req.id}
                    </Typography>
                </CardContent>
            </Card>
        </>
    );
};