import React from "react";
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../features/authentication/hooks/useAuth.tsx';

interface PublicRouteProps {
    redirectTo?: string;
}

/**
 * PublicRoute - Wraps routes accessible only when NOT authenticated
 * Redirects to dashboard if user is already logged in
 */
export const PublicRoute = ({ redirectTo = '/dashboard' }: PublicRouteProps) => {
    const { isAuthenticated, isLoading } = useAuth();

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-900 mx-auto"></div>
                    <p className="mt-4 text-gray-600">Loading...</p>
                </div>
            </div>
        );
    }

    if (isAuthenticated) {
        return <Navigate to={redirectTo} replace />;
    }

    return <Outlet />;
};
