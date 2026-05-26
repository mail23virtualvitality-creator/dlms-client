// src/components/ProtectedRoute.tsx
import React, { type JSX } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

interface ProtectedRouteProps {
    children: JSX.Element;
    allowedRoles?: ("employee" | "manager")[];
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = (
    { children, allowedRoles }
) => {
    const { user } = useAuth();

    if (!user) {
        return <Navigate to="/" replace />; // redirect to login
    }

    if (allowedRoles && !allowedRoles.includes(user.role!)) {
        return <Navigate to="/" replace />; // unauthorized
    }

    return children;
};

export default ProtectedRoute;
