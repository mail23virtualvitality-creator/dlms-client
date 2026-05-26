/* eslint-disable @typescript-eslint/no-explicit-any */
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { Timestamp } from 'firebase/firestore';
import { doc, getDoc } from 'firebase/firestore';
import * as React from 'react';
import { firedb } from '../../service/firebase/firebase_service';
import { markAsReadService } from '../../service/notification_service';
import type { Router } from '@toolpad/core';

interface NotificationCardProps {
    noti: {
        id: string;
        type: string;
        isRead: boolean;
        dateAdded: Timestamp | { toDate: () => Date };
        message?: string;
        leaveRequestId?: string;
        employeeId?: string;
        managerId?: string;
    };
    router?: Router
}

export const NotificationCard = (
    { noti, router }: NotificationCardProps
) => {

    // ^ STATES
    const [leaveTypeName, setLeaveTypeName] = React.useState<string>('---');
    const [employeeName, setEmployeeName] = React.useState<string>('');

    React.useEffect(() => {
        const fetchLeaveType = async () => {
            if (!noti.leaveRequestId) return;

            try {
                const requestRef = doc(firedb, 'leaverequest', noti.leaveRequestId);
                const requestSnap = await getDoc(requestRef);
                if (!requestSnap.exists()) return;

                const leaveTypeId = requestSnap.data()['leaveTypeId'];
                if (!leaveTypeId) return;

                const leaveTypeRef = doc(firedb, 'leavetype', leaveTypeId);
                const leaveTypeSnap = await getDoc(leaveTypeRef);
                if (!leaveTypeSnap.exists()) return;

                setLeaveTypeName(leaveTypeSnap.data()['type'] ?? 'Leave Request');
            } catch (error) {
                console.error('Failed to load leave type for notification:', error);
            }
        };

        fetchLeaveType();
    }, [noti.leaveRequestId]);

    React.useEffect(() => {
        const fetchEmployeeName = async () => {
            if (!noti.employeeId) {
                setEmployeeName('');
                return;
            }

            try {
                const employeeRef = doc(firedb, 'employee', noti.employeeId);
                const employeeSnap = await getDoc(employeeRef);
                if (!employeeSnap.exists()) {
                    setEmployeeName('');
                    return;
                }

                const employeeData = employeeSnap.data();
                const name = employeeData?.name ?? '';
                const surname = employeeData?.surname ?? '';
                setEmployeeName([name, surname].filter(Boolean).join(' '));
            } catch (error) {
                console.error('Failed to load employee for notification:', error);
                setEmployeeName('');
            }
        };

        fetchEmployeeName();
    }, [noti.employeeId]);

    // ^ HELPER FUNCTIONS
    const getTypeColor = (type: string) => {
        if (type === 'LEAVE_REQUEST') return '#047857';
        if (type === 'LEAVE_RESPONSE') return '#2C3E99';
        return '#2C3E99';
    };

    const getLabel = (type: string) => {
        if (type === 'LEAVE_REQUEST') return 'Leave Request';
        if (type === 'LEAVE_RESPONSE') return 'Leave Response';
        return type;
    };

    const getDateString = (dateValue: Timestamp | { toDate: () => Date }) => {
        const date = typeof (dateValue as Timestamp).toDate === 'function'
            ? (dateValue as Timestamp).toDate()
            : new Date(dateValue as unknown as string);

        return date.toLocaleString('en-GB', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            hour12: true,
        });
    };

    // * MARK AS READ ON CLICK
    const markAsRead = (id: string) => {
        if (!noti.isRead) {
            markAsReadService(id);
        }

        if (router) {
            const target = noti.leaveRequestId
                ? `/requests?requestId=${encodeURIComponent(noti.leaveRequestId)}`
                : '/requests';
            router.navigate(target);
        }
    }

    return (
        <Card
            key={noti.id}
            className="shadow-sm"
            onClick={() => markAsRead(noti.id)}
            sx={{
                transition: 'all 0.3s ease',
                borderLeft: `8px solid ${getTypeColor(noti.type)}`,
                backgroundColor: noti.isRead ? '#FFFFFF' : '#EEF6FF',
                boxShadow: noti.isRead ? 'none' : '0 8px 20px rgba(0, 0, 0, 0.06)',
                cursor: 'pointer',
                '&:hover': {
                    cursor: 'pointer',
                },
            }}
        >
            <CardContent>
                <Stack direction="row" spacing={2} sx={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <Box sx={{ flex: 1 }}>
                        <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 0.5 }}>
                            <Typography
                                variant="subtitle1"
                                sx={{
                                    fontWeight: noti.isRead ? 700 : 800,
                                    color: noti.isRead ? 'text.primary' : 'primary.main',
                                }}
                            >
                                {noti.message ?? leaveTypeName}
                            </Typography>
                            {!noti.isRead && (
                                <Chip
                                    label="NEW"
                                    size="small"
                                    color="error"
                                    sx={{ fontWeight: 700 }}
                                />
                            )}
                        </Stack>
                        {employeeName && (
                            <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
                                {employeeName}
                            </Typography>
                        )}
                        <Typography variant="body2" color="text.secondary">
                            {getDateString(noti.dateAdded)}
                        </Typography>
                    </Box>
                    <Chip
                        label={getLabel(noti.type)}
                        size="small"
                        color={noti.type === 'LEAVE_REQUEST' ? 'warning' : noti.type === 'LEAVE_RESPONSE' ? 'success' : 'primary'}
                        variant={noti.isRead ? 'outlined' : 'filled'}
                    />
                </Stack>
            </CardContent>
        </Card>
    );
};