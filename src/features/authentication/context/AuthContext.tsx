import React, { createContext, useContext, useEffect, ReactNode, useCallback, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../../../app/store';
import { logout as reduxLogout } from '../../../features/authentication/authSlice';
import API from '../../../api/api';

export interface User {
    id: string;
    email: string;
    roles: string[];
    clientType: string;
    status: string;
    verificationStatus?: string;
}

interface AuthContextType {
    user: User | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    logout: () => Promise<void>;
    checkSession: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
    const dispatch = useDispatch();
    const hasCheckedSession = useRef(false);
    
    // Get auth state from Redux
    const { user, isLoading } = useSelector((state: RootState) => state.auth);

    const logout = async () => {
        try {
            await API.post('/b2b/auth/logout');
            document.cookie.split(';').forEach((cookie) => {
                const name = cookie.split('=')[0].trim();
                document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/`;
            });
            localStorage.clear();
            dispatch(reduxLogout());
        } catch (error) {
            console.error('Logout failed:', error);
            dispatch(reduxLogout());
        }
    };

    const checkSession = useCallback(async () => {
        if (hasCheckedSession.current) return;
        
        try {
            // This will be handled by your Redux auth slice
            // You can either dispatch a Redux thunk here or rely on your existing auth slice's session check
            const res = await API.get('/b2b/auth/me', { timeout: 10000 });
            
            if (res.data?.success && res.data?.data?.user) {
                // If you have a Redux action to set user, dispatch it here
                // dispatch(setUser(res.data.data.user));
            }
        } catch (error: any) {
            if (error.response?.status !== 401) {
                console.error('Session check failed:', error);
            }
        } finally {
            hasCheckedSession.current = true;
        }
    }, [dispatch]);

    useEffect(() => {
        checkSession();
    }, [checkSession]);

    return (
        <AuthContext.Provider
            value={{
                user,
                isAuthenticated: !!user,
                isLoading,
                logout,
                checkSession,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export const useAuthContext = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuthContext must be used within an AuthProvider');
    }
    return context;
};