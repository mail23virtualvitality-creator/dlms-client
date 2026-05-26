/* eslint-disable @typescript-eslint/no-explicit-any */
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { doc, getDoc } from 'firebase/firestore';
import * as React from 'react';
import { firedb } from '../../service/firebase/firebase_service';
import { updateLeaveRequestService } from '../../service/leave_request_service';

export const RequestTab = (
    {
        request
    }: {
        request: any
    }
) => {
    const [isExpanded, setIsExpanded] = React.useState<boolean>(false);
    const [requestDetails, setRequestDetails] = React.useState<any>(null);
    const [employee, setEmployee] = React.useState<any>(null);
    const [leaveType, setLeaveType] = React.useState<any>(null);
    const [department, setDepartment] = React.useState<any>(null);
    const [responseText, setResponseText] = React.useState<string>('');
    const [isLoading, setIsLoading] = React.useState<boolean>(false);
    const [actionMessage, setActionMessage] = React.useState<string>('');

    React.useEffect(() => {
        const fetchAllInfo = async () => {
            if (!request?.id) return;

            try {
                const requestRef = doc(firedb, 'leaverequest', request.id);
                const requestSnap = await getDoc(requestRef);
                if (!requestSnap.exists()) return;

                const requestData = requestSnap.data();
                setRequestDetails({ id: request.id, ...requestData });

                const employeeId = requestData?.employeeId;
                const leaveTypeId = requestData?.leaveTypeId;
                const departmentId = requestData?.departmentId;

                const employeeRef = employeeId ? doc(firedb, 'employee', employeeId) : null;
                const leaveTypeRef = leaveTypeId ? doc(firedb, 'leavetype', leaveTypeId) : null;
                const departmentRef = departmentId ? doc(firedb, 'department', departmentId) : null;

                const [employeeSnap, leaveTypeSnap, departmentSnap] = await Promise.all([
                    employeeRef ? getDoc(employeeRef) : Promise.resolve(null),
                    leaveTypeRef ? getDoc(leaveTypeRef) : Promise.resolve(null),
                    departmentRef ? getDoc(departmentRef) : Promise.resolve(null),
                ]);

                setEmployee(employeeSnap?.exists() ? employeeSnap.data() : null);
                setLeaveType(leaveTypeSnap?.exists() ? leaveTypeSnap.data() : null);
                setDepartment(departmentSnap?.exists() ? departmentSnap.data() : null);
            } catch (error) {
                console.error('Failed to load request tab data:', error);
            }
        };

        fetchAllInfo();
    }, [request, request?.id]);

    const toggleExpand = () => {
        setIsExpanded((current) => !current);
    };

    const getDisplayValue = (value: any) => (value === undefined || value === null ? '—' : String(value));

    const formatDateValue = (value: any) => {
        if (!value) return '—';
        const date = typeof value.toDate === 'function' ? value.toDate() : new Date(value);
        const day = String(date.getDate()).padStart(2, '0');
        const month = date.toLocaleString('en-GB', { month: 'short' });
        const year = date.getFullYear();
        let hour = date.getHours();
        const minute = String(date.getMinutes()).padStart(2, '0');
        const ampm = hour >= 12 ? 'PM' : 'AM';
        hour = hour % 12 || 12;
        const hourStr = String(hour).padStart(2, '0');
        return `${day} ${month} ${year}, ${hourStr}:${minute}${ampm}`;
    };

    const handleAction = async (status: 'APPROVED' | 'REJECTED') => {
        if (!requestDetails?.id) return;

        setIsLoading(true);
        setActionMessage('');

        try {

            // UPDATE LEAVE REQUEST ON THE BACK END
            await updateLeaveRequestService(request.id, status, responseText);

            setActionMessage(`Request ${status.toLowerCase()} successfully.`);
        } catch (error) {
            console.error('Failed to update request status:', error);
            setActionMessage('Unable to update request.');
        } finally {
            setIsLoading(false);
        }
    };

    const headerTitle = requestDetails?.id ?? request?.id ?? 'Request';
    const requestStatus = requestDetails?.status ?? request?.status;
    const normalizedStatus = String(requestStatus ?? '').toUpperCase();
    const requestDateRange = requestDetails?.startDate && requestDetails?.endDate
        ? `${formatDateValue(requestDetails.startDate).split(',')[0]} - ${formatDateValue(requestDetails.endDate).split(',')[0]}`
        : getDisplayValue(request?.dates);
    const pdfPreviewUrl = requestDetails?.documentUrl || requestDetails?.attachmentUrl || requestDetails?.fileUrl || requestDetails?.document;
    const shouldShowPdf = typeof pdfPreviewUrl === 'string' && pdfPreviewUrl.toLowerCase().endsWith('.pdf');

    return (
        <GridItem xs={12} md={6} key={request.id}>
            <Card
                className="shadow-sm"
                sx={{
                    cursor: 'pointer',
                    backgroundColor: normalizedStatus === 'APPROVED' ? '#ECFDF5' : normalizedStatus === 'REJECTED' ? '#FEF2F2' : '#EFF6FF',
                    border: '1px solid rgba(0, 0, 0, 0.08)',
                }}
            >
              <CardContent>
                <Stack direction="row" spacing={2} sx={{ justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }} onClick={toggleExpand}>
                  <Box>
                    <Typography variant="subtitle2" color="text.secondary" sx={{ fontWeight: 700, letterSpacing: '0.04em' }}>{headerTitle}</Typography>
                    <Typography variant="h6" sx={{ fontWeight: 800, mt: 0.5 }}>{employee ? `${employee.name} ${employee.surname}` : request?.employee ?? 'Unknown employee'}</Typography>
                    <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>{leaveType ? leaveType.type : request?.type ?? 'Leave Request'} · {requestDateRange}</Typography>
                  </Box>
                  <Chip label={requestStatus} color={getStatusColor(requestStatus)} />
                </Stack>

                {isExpanded && (
                    <Box sx={{ mt: 3 }}>
                        <Typography variant="subtitle2" color="text.secondary" gutterBottom>Leave request details</Typography>
                        <Stack spacing={1}>
                            <Typography variant="body2"><strong>Reason:</strong> {getDisplayValue(requestDetails?.reason)}</Typography>
                            <Typography variant="body2"><strong>Response:</strong> {getDisplayValue(requestDetails?.response)}</Typography>
                            <Typography variant="body2"><strong>Number of days:</strong> {getDisplayValue(requestDetails?.numberOfDays)}</Typography>
                            <Typography variant="body2"><strong>Start date:</strong> {formatDateValue(requestDetails?.startDate)}</Typography>
                            <Typography variant="body2"><strong>End date:</strong> {formatDateValue(requestDetails?.endDate)}</Typography>
                            <Typography variant="body2"><strong>Date added:</strong> {formatDateValue(requestDetails?.dateAdded)}</Typography>
                            <Typography variant="body2"><strong>Date updated:</strong> {formatDateValue(requestDetails?.dateUpdated)}</Typography>
                        </Stack>

                        <Divider sx={{ my: 2 }} />

                        <Typography variant="subtitle2" color="text.secondary" gutterBottom>Employee info</Typography>
                        <Stack spacing={1}>
                            <Typography variant="body2"><strong>ID:</strong> {getDisplayValue(employee?.employeeId)}</Typography>
                            <Typography variant="body2"><strong>Email:</strong> {getDisplayValue(employee?.email)}</Typography>
                            <Typography variant="body2"><strong>Contact:</strong> {getDisplayValue(employee?.contact)}</Typography>
                            <Typography variant="body2"><strong>Role:</strong> {getDisplayValue(employee?.role)}</Typography>
                            <Typography variant="body2"><strong>Balance:</strong> {getDisplayValue(employee?.leaveBalance)}</Typography>
                            <Typography variant="body2"><strong>Status:</strong> {getDisplayValue(employee?.status)}</Typography>
                        </Stack>

                        <Divider sx={{ my: 2 }} />

                        <Typography variant="subtitle2" color="text.secondary" gutterBottom>Leave type</Typography>
                        <Stack spacing={1}>
                            <Typography variant="body2"><strong>Type:</strong> {getDisplayValue(leaveType?.type)}</Typography>
                            <Typography variant="body2"><strong>Code:</strong> {getDisplayValue(leaveType?.code)}</Typography>
                            <Typography variant="body2"><strong>Description:</strong> {getDisplayValue(leaveType?.description)}</Typography>
                            <Typography variant="body2"><strong>Paid:</strong> {leaveType?.paid ? 'Yes' : 'No'}</Typography>
                            <Typography variant="body2"><strong>Max days:</strong> {getDisplayValue(leaveType?.maxDurationInDays)}</Typography>
                            <Typography variant="body2"><strong>Approval required:</strong> {leaveType?.approvalRequired ? 'Yes' : 'No'}</Typography>
                            <Typography variant="body2"><strong>Document required:</strong> {leaveType?.documentRequired ? 'Yes' : 'No'}</Typography>
                        </Stack>

                        <Divider sx={{ my: 2 }} />

                        <Typography variant="subtitle2" color="text.secondary" gutterBottom>Department</Typography>
                        <Stack spacing={1}>
                            <Typography variant="body2"><strong>Name:</strong> {getDisplayValue(department?.name)}</Typography>
                            <Typography variant="body2"><strong>ID:</strong> {getDisplayValue(requestDetails?.departmentId)}</Typography>
                        </Stack>

                        {shouldShowPdf && (
                            <Box sx={{ mt: 3, border: '1px solid rgba(0,0,0,0.12)', borderRadius: 2, overflow: 'hidden', minHeight: 260 }}>
                                <Typography variant="subtitle2" color="text.secondary" sx={{ p: 1, borderBottom: '1px solid rgba(0,0,0,0.08)' }}>
                                    Document preview
                                </Typography>
                                <Box sx={{ height: 260, overflow: 'hidden' }}>
                                    <iframe
                                        title="PDF preview"
                                        src={pdfPreviewUrl}
                                        width="100%"
                                        height="100%"
                                        style={{ border: 'none' }}
                                    />
                                </Box>
                            </Box>
                        )}

                        {!shouldShowPdf && pdfPreviewUrl && (
                            <Box sx={{ mt: 3, p: 2, border: '1px solid rgba(0,0,0,0.12)', borderRadius: 2 }}>
                                <Typography variant="subtitle2" color="text.secondary" gutterBottom>Document attached</Typography>
                                <Typography variant="body2" sx={{ wordBreak: 'break-all' }}>{pdfPreviewUrl}</Typography>
                            </Box>
                        )}

                        <Divider sx={{ my: 2 }} />

                        <TextField
                            label="Manager response"
                            value={responseText}
                            onChange={(event) => setResponseText(event.target.value)}
                            onClick={(event) => event.stopPropagation()}
                            multiline
                            fullWidth
                            rows={3}
                            placeholder="Add a note for approval or rejection"
                        />

                        <Stack direction="row" spacing={1} sx={{ mt: 2 }}>
                            <Button
                                variant="contained"
                                color="success"
                                disabled={isLoading || normalizedStatus === 'APPROVED' || normalizedStatus === 'REJECTED'}
                                onClick={(event) => { event.stopPropagation(); handleAction('APPROVED'); }}
                            >
                                Approve
                            </Button>
                            <Button
                                variant="outlined"
                                color="error"
                                disabled={isLoading || normalizedStatus === 'REJECTED' || normalizedStatus === 'APPROVED' }
                                onClick={(event) => { event.stopPropagation(); handleAction('REJECTED'); }}
                            >
                                Reject
                            </Button>
                        </Stack>

                        {actionMessage && (
                            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                                {actionMessage}
                            </Typography>
                        )}
                    </Box>
                )}
              </CardContent>
            </Card>
          </GridItem>
    );
};


function GridItem({
  children,
  xs = 12,
  md = 12,
}: {
  children: React.ReactNode;
  xs?: number;
  md?: number;
}) {
  return (
    <Box sx={{ gridColumn: { xs: `span ${xs}`, md: `span ${md}` } }}>
      {children}
    </Box>
  );
}

function getStatusColor(status: string) {
  const upperStatus = status?.toUpperCase();
  if (upperStatus === 'APPROVED') return 'success';
  if (upperStatus === 'REJECTED') return 'error';
  if (upperStatus === 'PENDING') return 'warning';
  return 'default';
}