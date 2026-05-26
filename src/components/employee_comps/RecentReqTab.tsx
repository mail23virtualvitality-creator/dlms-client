/* eslint-disable @typescript-eslint/no-explicit-any */
import {
    Box,
    Chip,
    Divider,
    ListItem,
    Typography
} from "@mui/material";
import { doc, getDoc } from "firebase/firestore";
import React, { useEffect, useState } from "react";
import { firedb } from "../../service/firebase/firebase_service";

export const RecentReqTab = (
    {
        req
    }: {
        req: LeaveRequest;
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

    // ^ FUNCTIONS
    const formatRange = (start?: Date, end?: Date): string => {
        if (!start) return "";
        const startStr = start.toLocaleDateString("en-GB", {
            day: "numeric",
            month: "short",
        });
        if (!end) return startStr;
        const endStr = end.toLocaleDateString("en-GB", {
            day: "numeric",
            month: "short",
        });
        return `${startStr} - ${endStr}`;
    };

    return (
        <React.Fragment key={req?.id}>
            <ListItem disableGutters>
                <Box className="w-100 d-flex justify-content-between align-items-center gap-3">
                    <Box>
                        <Typography sx={{ fontWeight: 700 }}>{leaveType?.type}</Typography>
                        <Typography color="text.secondary" variant="body2">
                            {
                                formatRange(req?.startDate, req?.endDate)
                            }
                        </Typography>
                    </Box>
                    <Chip
                        label={req?.status}
                        sx={{
                            bgcolor:
                                req?.status === "PENDING"
                                    ? "#fff2e8"
                                    : req?.status === "APPROVED"
                                        ? "#eaf9f0"
                                        : "#e8e8e8",
                            color:
                                req?.status === "PENDING"
                                    ? "#d86f00"
                                    : req?.status === "APPROVED"
                                        ? "#147049"
                                        : "#444444",
                            fontWeight: 700,
                        }
                        }
                    />
                </Box>
            </ListItem>
            <Divider component="li" />
        </React.Fragment>
    );
};

interface LeaveRequest {
    id: string;
    status: "APPROVED" | "REJECTED" | "PENDING";
    reason: string;
    response: string;
    numberOfDays: number;
    startDate: Date;
    endDate?: Date;
    dateAdded: Date;
    dateUpdated: Date;
    departmentId: string;
    employeeId: string;
    leaveTypeId: string;
}