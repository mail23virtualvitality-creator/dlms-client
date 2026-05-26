/* eslint-disable @typescript-eslint/no-explicit-any */
import BarChartIcon from '@mui/icons-material/BarChart';
// import CampaignIcon from '@mui/icons-material/Campaign';
// import GroupIcon from '@mui/icons-material/Group';
// import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import SendIcon from '@mui/icons-material/Send';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import Stack from '@mui/material/Stack';
import { createTheme } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import { AppProvider, type Navigation, type Router } from '@toolpad/core/AppProvider';
import { DashboardLayout } from '@toolpad/core/DashboardLayout';
import { useDemoRouter } from '@toolpad/core/internal';
import * as React from 'react';
import dlmslogo from "../../assets/images/icons/favicon.ico";
import { BadgedTab } from '../../components/admin_comps/BadgedTab';
import { NotificationCard } from '../../components/admin_comps/NotificationCard';
import { RecentRequestCard } from '../../components/admin_comps/RecentRequestCard';
import { useAuth } from '../../context/AuthContext';
import { useAdminDashboard } from '../../hooks/admin_hooks/useAdminDashboard';
import { RequestTab } from '../../components/admin_comps/RequestTab';

export default function AdminDashboard(props: DemoProps) {

  // TOOL PAD ITEMS
  const { window } = props;
  const router = useDemoRouter('/dashboard');
  const demoWindow = window !== undefined ? window() : undefined;
  // CUSTOM ITEMS
  const dash_data = useAdminDashboard();
  const { user, logout } = useAuth();

  return (
    <AppProvider
      navigation={NAVIGATION}
      router={router}
      theme={demoTheme}
      window={demoWindow}
      branding=
      {{
        logo: <img src={dlmslogo} alt="DLMS Logo" />,
        title: "",
        // title: "DLMS Manager Portal",
        homeUrl: "/dashboard"
      }}
      authentication={{
        signIn: () => { },
        signOut: logout,
      }}
      session={{
        user: user ? {
          name: user.email,
          image: undefined,
        } : undefined,
      }}
    >
      <DashboardLayout>
        {
          renderPanel(
            router.pathname,
            dash_data,
            router
          )
        }
      </DashboardLayout>
    </AppProvider>
  );
}

function renderPanel(
  pathname: string,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  dash_data?: any,
  router?: Router,
) {
  const segment = pathname.replace(/^\//, '') || 'dashboard';
  switch (segment) {
    case 'notifications':
      return renderNotifications(
        dash_data,
        router
      );
    case 'requests':
      return renderRequests(
        dash_data
      );
    case 'team':
      return renderTeam();
    case 'analytics':
      return renderAnalytics();
    case 'export':
      return renderExport();
    case 'help':
      return renderHelp();
    default:
      return renderDashboard(dash_data, router);
  }
}

function renderDashboard(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  dash_data: any,
  router?: Router
) {

  const {
    pendLevCount, activeMembers, activeLeaves, leaveRequests
  } = dash_data;

  const stats = [
    { label: 'Pending requests', value: pendLevCount, color: '#2C3E99' },
    { label: 'Active leaves', value: activeLeaves, color: '#047857' },
    { label: 'Active members', value: activeMembers, color: '#F59E0B' },
  ];

  return (
    <Box sx={{ px: { xs: 1, md: 3 }, py: 2 }}>
      <Box className="mb-4">
        <Typography variant="h4" gutterBottom>
          Manager Dashboard
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Centralized overview of pending approvals, team availability, AI conflict alerts, and export actions.
        </Typography>
      </Box>

      {/* STATS */}
      <GridContainer>
        {stats.map((item) => (
          <GridItem key={item.label} xs={12} md={4}>
            <Card className="shadow-sm" sx={{ borderLeft: `6px solid ${item.color}`, minHeight: 140 }}>
              <CardContent>
                <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                  {item.label}
                </Typography>
                <Typography variant="h5" sx={{ fontWeight: 700 }}>
                  {item.value}
                </Typography>
              </CardContent>
            </Card>
          </GridItem>
        ))}
      </GridContainer>

      {/* SPACING */}
      <Box>
        <div className="p-2" />
      </Box>

      <GridContainer>
        <GridItem xs={12} md={8}>
          <Card className="shadow-sm mb-3">
            <CardContent>
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <Box>
                  <Typography variant="h6">Recent leave requests</Typography>
                  <Typography variant="body2" color="text.secondary">
                    Review the latest requests from your department.
                  </Typography>
                </Box>
                <Button variant="contained" color="primary" onClick={() => router?.navigate('/requests')}>
                  View all requests
                </Button>
              </Stack>

              <Divider sx={{ my: 2 }} />
              <Stack direction="column" spacing={2}>
                {

                  leaveRequests
                    .sort(
                      (a: any, b: any) => {
                        if (b.dateAdded && a.dateAdded) {

                          const ans = b.dateAdded.toMillis() - a.dateAdded.toMillis();
                          return ans;
                        }

                        return 0;
                      }
                    )
                    // limit to 6
                    .slice(0, 6)
                    .map((request: any) => {

                      return (
                        <RecentRequestCard
                          key={request.id}
                          request={request}
                        />
                      )
                    }
                    )}
              </Stack>
            </CardContent>
          </Card>
        </GridItem>

        <GridItem xs={12} md={4}>
          <Card className="shadow-sm mb-3" sx={{ backgroundColor: '#F3F5FA' }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                AI conflict overview
              </Typography>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                Immediate alerts for overlapping leave
              </Typography>
              <Stack spacing={2}>
                {
                dash_data
                  .conflictLogs
                  .slice(0, 2)
                  .map((insight: any) => (
                  <Box key={insight.id} className="p-3 rounded-3" style={{ backgroundColor: '#FFFFFF' }}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>Conflict Alert</Typography>
                    <Typography variant="body2" color="text.secondary">{insight.conflictReasons[0]}</Typography>
                    <Typography variant="body2" color="text.secondary">Employee ID: {insight.managerId}</Typography>
                  </Box>
                )
                )
                }
              </Stack>
            </CardContent>
          </Card>

          {/* <Card className="shadow-sm" sx={{ backgroundColor: '#FFFFFF' }}>
            <CardContent>
              <Typography variant="h6">Quick actions</Typography>
              <Stack spacing={2} sx={{ mt: 2 }}>
                <Button variant="outlined" color="secondary" onClick={() => router?.navigate('/team')}>Review team load</Button>
                <Button variant="contained" color="primary" onClick={() => router?.navigate('/analytics')}>AI insights</Button>
                <Button variant="outlined" sx={{ color: '#2C3E99', borderColor: '#2C3E99' }} onClick={() => router?.navigate('/export')}>Export report</Button>
              </Stack>
            </CardContent>
          </Card> */}
        </GridItem>
      </GridContainer>
    </Box>
  );
}

const NAVIGATION: Navigation = [
  {
    kind: 'header',
    title: 'Manager Portal',
  },
  {
    segment: 'dashboard',
    title: 'Dashboard',
    icon: <BarChartIcon />,
  },
  {
    segment: 'notifications',
    title: 'Notifications',
    icon: (
      <BadgedTab />
    ),
  },
  {
    segment: 'requests',
    title: 'Requests',
    icon:
      <SendIcon />
  },
  // {
  //   segment: 'team',
  //   title: 'Team Overview',
  //   icon: <GroupIcon />,
  // },
  // {
  //   segment: 'analytics',
  //   title: 'AI Insights',
  //   icon: <CampaignIcon />,
  // },
  // {
  //   segment: 'export',
  //   title: 'Export',
  //   icon: <WarningAmberIcon />,
  // },
  // {
  //   segment: 'help',
  //   title: 'Help',
  //   icon: <CampaignIcon />,
  // },
];

const demoTheme = createTheme({
  palette: {
    primary: {
      main: '#2C3E99',
    },
    secondary: {
      main: '#E74C3C',
    },
    background: {
      default: '#F3F5FA',
      paper: '#FFFFFF',
    },
  },
  typography: {
    fontFamily: 'Inter, Arial, sans-serif',
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          borderRadius: 8,
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          backgroundColor: '#3c56ec', // Lighter blue for the app bar
        },
      },
    },
  },
});

const teamOverview = [
  { name: 'Nomsa Ndlovu', role: 'HR Manager', status: 'Active', leaveBalance: '8/15' },
  { name: 'Lerato Mokoena', role: 'Finance Analyst', status: 'On leave', leaveBalance: '5/15' },
  { name: 'Sipho Khumalo', role: 'Operations Lead', status: 'Active', leaveBalance: '10/15' },
];

const aiInsights = [
  { title: 'Team overlap detected', description: '2 employees requested leave on the same critical week.', severity: 'High' },
  { title: 'Leave balance warning', description: 'Zanele Dube has only 2 annual leave days remaining.', severity: 'Medium' },
  { title: 'Staffing shortage', description: 'Potential shortfall during 20–24 May in Operations.', severity: 'High' },
];

function GridContainer({
  children,
  columns = { xs: '1fr', md: 'repeat(12, minmax(0, 1fr))' },
}: {
  children: React.ReactNode;
  columns?: string | Record<string, string>;
}) {
  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: columns, gap: 3, width: '100%' }}>
      {children}
    </Box>
  );
}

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

function renderRequests(
  dash_data: any
) {

  const { requests } = dash_data;

  return (
    <Box sx={{ px: { xs: 1, md: 3 }, py: 2 }}>
      <Typography variant="h4" gutterBottom>Leave Requests</Typography>
      <Typography variant="body2" color="text.secondary" className="mb-3">
        Manage pending approvals, review request status, and identify AI conflict warnings.
      </Typography>
      <GridContainer>
        {
          requests
            .sort(
              (a: any, b: any) => {
                if (b.dateAdded && a.dateAdded) {

                  const ans = b.dateAdded.toMillis() - a.dateAdded.toMillis();
                  return ans;
                }

                return 0;
              }
            )
            .map(
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              (request: any) => (
                <RequestTab
                  key={request.id}
                  request={request}
                />
              )
            )
        }
      </GridContainer>
    </Box>
  );
}

function renderTeam() {
  return (
    <Box sx={{ px: { xs: 1, md: 3 }, py: 2 }}>
      <Typography variant="h4" gutterBottom>Team Overview</Typography>
      <Typography variant="body2" color="text.secondary" className="mb-3">
        Employee status, leave balances, and current department coverage.
      </Typography>
      <GridContainer>
        {teamOverview.map((member) => (
          <GridItem xs={12} md={4} key={member.name}>
            <Card className="shadow-sm">
              <CardContent>
                <Typography variant="subtitle2" color="text.secondary">{member.role}</Typography>
                <Typography variant="h6" sx={{ fontWeight: 700 }}>{member.name}</Typography>
                <Stack direction="row" spacing={1} sx={{ mt: 2 }}>
                  <Chip label={member.status} color={member.status === 'Active' ? 'success' : 'warning'} size="small" />
                  <Chip label={`Balance ${member.leaveBalance}`} size="small" />
                </Stack>
              </CardContent>
            </Card>
          </GridItem>
        ))}
      </GridContainer>
    </Box>
  );
}

function renderAnalytics() {
  return (
    <Box sx={{ px: { xs: 1, md: 3 }, py: 2 }}>
      <Typography variant="h4" gutterBottom>AI Report & Analytics</Typography>
      <Typography variant="body2" color="text.secondary" className="mb-3">
        Insights from historical leave patterns, conflict detection, and future risk signals.
      </Typography>
      <GridContainer>
        {aiInsights.map((insight) => (
          <GridItem xs={12} md={4} key={insight.title}>
            <Card className="shadow-sm" sx={{ minHeight: 180 }}>
              <CardContent>
                <Typography variant="subtitle2" color="text.secondary">Severity: {insight.severity}</Typography>
                <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>{insight.title}</Typography>
                <Typography variant="body2" color="text.secondary">{insight.description}</Typography>
              </CardContent>
            </Card>
          </GridItem>
        ))}
      </GridContainer>
    </Box>
  );
}

function renderExport() {
  return (
    <Box sx={{ px: { xs: 1, md: 3 }, py: 2 }}>
      <Typography variant="h4" gutterBottom>Export</Typography>
      <Typography variant="body2" color="text.secondary" className="mb-3">
        Export leave and team reports in CSV format for your department.
      </Typography>
      <GridContainer>
        <GridItem xs={12} md={6}>
          <Card className="shadow-sm">
            <CardContent>
              <Typography variant="h6" gutterBottom>Team report</Typography>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                Download current team details, department roles, and leave balances.
              </Typography>
              <Button variant="contained" color="primary">Download CSV</Button>
            </CardContent>
          </Card>
        </GridItem>
        <GridItem xs={12} md={6}>
          <Card className="shadow-sm">
            <CardContent>
              <Typography variant="h6" gutterBottom>Leave requests</Typography>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                Export pending and approved leave requests for manager review.
              </Typography>
              <Button variant="contained" color="secondary">Download CSV</Button>
            </CardContent>
          </Card>
        </GridItem>
      </GridContainer>
    </Box>
  );
}

function renderHelp() {
  return (
    <Box sx={{ px: { xs: 1, md: 3 }, py: 2 }}>
      <Typography variant="h4" gutterBottom>Help & Guidance</Typography>
      <Typography variant="body2" color="text.secondary" className="mb-3">
        Support resources for leave approval policies, team management, and AI alerts.
      </Typography>
      <Stack spacing={3}>
        <Card className="shadow-sm">
          <CardContent>
            <Typography variant="h6">Managing leave approvals</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              Approve or reject requests based on team capacity, leave type, and conflict alerts.
            </Typography>
          </CardContent>
        </Card>
        <Card className="shadow-sm">
          <CardContent>
            <Typography variant="h6">Using AI insights</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              Leverage the AI summary to avoid staffing shortages and improve leave planning.
            </Typography>
          </CardContent>
        </Card>
      </Stack>
    </Box>
  );
}

function renderNotifications(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  dash_data: any,
  router?: Router
) {

  const { notifications } = dash_data;

  return (
    <Box sx={{ px: { xs: 1, md: 3 }, py: 2 }}>
      <Stack direction="row" spacing={2} sx={{ alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
        <Box>
          <Typography variant="h4" gutterBottom>
            Notifications
          </Typography>
        </Box>
      </Stack>

      <Stack spacing={2}>
        {notifications.length === 0 ? (
          <Card className="shadow-sm">
            <CardContent>
              <Typography color="text.secondary">No notifications</Typography>
            </CardContent>
          </Card>
        ) : (
          notifications
            // sort by Firestore Timestamp (latest first)
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            .sort(
              (a: any, b: any) => {
                if (b.dateAdded && a.dateAdded) {

                  const ans = b.dateAdded.toMillis() - a.dateAdded.toMillis();
                  return ans;
                }

                return 0;
              }
            )
            // limit to 6
            .map(
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              (noti: any) => {

                return (
                  <NotificationCard
                    key={noti.id}
                    noti={noti}
                    router={router}
                  />
                );
              }
            )
        )}
      </Stack>
    </Box>
  );
}

interface DemoProps {
  window?: () => Window;
}
