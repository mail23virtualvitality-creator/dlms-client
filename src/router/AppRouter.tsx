import { createBrowserRouter, createRoutesFromElements, Route, RouterProvider } from "react-router-dom";
import { RootLayout } from "../layout/RootLayout";
import LoginPage from "../pages/LoginPage";
import NotFoundPage from "../pages/NotFoundPage";
import { EmployeeLayout } from "../layout/EmployeeLayout";
import Dashboard from "../pages/employee/Dashboard";
import LeaveRequestsPage from "../pages/employee/LeaveRequestsPage";
import { AdminLayout } from "../layout/AdminLayout";
import AdminDashboard from "../pages/admin/AdminDashboard";
import ProtectedRoute from "./ProtectedRoute";

export const AppRouter = () => {

    const router = createBrowserRouter(
        createRoutesFromElements(
            <Route path="/" element={<RootLayout />}>
                {/* ^ LOGIN PAGE */}
                <Route path="/" element={<LoginPage />} />

                {/* EMPLOYEE SIDE */}
                <Route
                    path="/employee"
                    element={
                        <ProtectedRoute allowedRoles={["employee"]}>
                            <EmployeeLayout />
                        </ProtectedRoute>
                    }
                >

                    <Route index element={<Dashboard />} />
                    <Route path="requests" element={<LeaveRequestsPage />} />

                </Route>

                {/* ADMIN SIDE */}
                <Route
                    path="/manager"
                    element={
                        <ProtectedRoute allowedRoles={["manager"]}>
                            <AdminLayout />
                        </ProtectedRoute>}
                >

                    <Route
                        path="/manager"
                        element={<AdminDashboard />}
                    />

                </Route>

                <Route path="*" element={<NotFoundPage />} />
            </Route>
        )
    )

    return (
        <RouterProvider router={router} />
    );
};