import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../features/authentication/hooks/useAuth.tsx';

interface PublicRouteProps {
  redirectTo?: string;
}

export const PublicRoute = ({ redirectTo = '/' }: PublicRouteProps) => {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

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
    // Check for stored redirect path from sessionStorage or localStorage
    const storedRedirect = sessionStorage.getItem('redirectAfterLogin') ||
      localStorage.getItem('redirectAfterLogin');

    console.log('🔄 PublicRoute: Checking for redirect...');
    console.log('📝 storedRedirect:', storedRedirect);
    console.log('📍 current path:', location.pathname);

    // Check if we're on login page and there's a valid redirect path
    const isLoginPage = location.pathname === '/b2b' || location.pathname === '/login';

    if (isLoginPage && storedRedirect && storedRedirect !== '/b2b' && storedRedirect !== '/login') {
      console.log('🔄 PublicRoute: Redirecting to stored path:', storedRedirect);
      // Clear both storages
      sessionStorage.removeItem('redirectAfterLogin');
      localStorage.removeItem('redirectAfterLogin');
      return <Navigate to={storedRedirect} replace />;
    }

    // Also check for pending traveller data (means user was on traveller info page)
    const pendingTravellerData = sessionStorage.getItem('pendingTravellerData');
    if (isLoginPage && pendingTravellerData) {
      console.log('🔄 PublicRoute: Found pending traveller data, redirecting to /traveller-info');
      return <Navigate to="/traveller-info" replace />;
    }

    console.log('🔄 PublicRoute: No stored redirect, going to default:', redirectTo);
    return <Navigate to={redirectTo} replace />;
  }

  return <Outlet />;
};
























// import React from 'react';
// import { Navigate, Outlet } from 'react-router-dom';
// import { useAuth } from '../features/authentication/hooks/useAuth.tsx';

// interface PublicRouteProps {
//   redirectTo?: string;
// }

// /**
//  * PublicRoute - Wraps routes accessible only when NOT authenticated
//  * Redirects to dashboard if user is already logged in
//  */
// // export const PublicRoute = ({ redirectTo = '/dashboard' }: PublicRouteProps) => {
// export const PublicRoute = ({ redirectTo = '/' }: PublicRouteProps) => {
//   const { isAuthenticated, isLoading } = useAuth();

//   if (isLoading) {
//     return (
//       <div className="min-h-screen flex items-center justify-center bg-gray-50">
//         <div className="text-center">
//           <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-900 mx-auto"></div>
//           <p className="mt-4 text-gray-600">Loading...</p>
//         </div>
//       </div>
//     );
//   }

//   if (isAuthenticated) {
//     return <Navigate to={redirectTo} replace />;
//   }

//   return <Outlet />;
// };
