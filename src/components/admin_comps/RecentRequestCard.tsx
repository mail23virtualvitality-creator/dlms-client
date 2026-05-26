/* eslint-disable @typescript-eslint/no-explicit-any */
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import { Timestamp, doc, getDoc } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { firedb } from '../../service/firebase/firebase_service';

export const RecentRequestCard = (
    {
        request
    }: {
        request: any
    }
) => {

    const [employee, setEmployee] = useState<any | null>(null);
    const [leaveType, setLeaveType] = useState<any | null>(null);

    useEffect(() => {

        if (request && request.employeeId && request.leaveTypeId) {
            const fetchData = async () => {
                // Employee
                const empRef = doc(firedb, "employee", request.employeeId);
                const empSnap = await getDoc(empRef);
                if (empSnap.exists()) setEmployee(empSnap.data());

                // LeaveType
                const ltRef = doc(firedb, "leavetype", request.leaveTypeId);
                const ltSnap = await getDoc(ltRef);
                
                if (ltSnap.exists()) setLeaveType(ltSnap.data());
            };

            fetchData();
        }
    }, [request, request.employeeId, request.leaveTypeId]);

    const formatRange = (start?: Timestamp, end?: Timestamp): string => {
        if (!start) return "";
        const startStr = start.toDate().toLocaleDateString("en-GB", {
            day: "numeric",
            month: "short",
        });
        if (!end) return startStr;
        const endStr = end.toDate().toLocaleDateString("en-GB", {
            day: "numeric",
            month: "short",
        });
        return `${startStr} - ${endStr}`;
    };

    return (
        <Box key={request.id} className="p-3 rounded-3" style={{ backgroundColor: '#F8FAFF' }}>
            <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} sx={{ justifyContent: 'space-between', alignItems: 'center' }}>
                <Box>
                    <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                        {employee ? `${employee.name} ${employee.surname}` : "Loading..."}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                        {leaveType ? leaveType["type"] : "---"} · {formatRange(request.startDate as Timestamp, request.endDate as Timestamp)}
                    </Typography>
                </Box>
                <Chip label={request.status} color={getStatusColor(request.status)} />
            </Stack>
        </Box>
    );
};

function getStatusColor(status: string) {
    if (status === 'Approved') return 'success';
    if (status === 'Rejected') return 'error';
    return 'warning';
}
