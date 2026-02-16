import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback, useRef } from 'react';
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
    login: (userData: User) => void;
    logout: () => Promise<void>;
    checkSession: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const hasCheckedSession = useRef(false);

    const login = (userData: User) => {
        setUser(userData);
    };

    const logout = async () => {
        try {
            await API.post('/b2b/auth/logout');
            document.cookie.split(';').forEach((cookie) => {
                const name = cookie.split('=')[0].trim();
                document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/`;
            });
            localStorage.clear();
            setUser(null);
        } catch (error) {
            console.error('Logout failed:', error);
            setUser(null);
        }
    };

    const checkSession = useCallback(async () => {
        if (hasCheckedSession.current) return;
        
        try {
            setIsLoading(true);
            const res = await API.get('/b2b/auth/me', { timeout: 10000 });
            
            if (res.data?.success && res.data?.data?.user) {
                setUser(res.data.data.user);
            } else {
                setUser(null);
            }
        } catch (error: any) {
            if (error.response?.status !== 401) {
                console.error('Session check failed:', error);
            }
            setUser(null);
        } finally {
            setIsLoading(false);
            hasCheckedSession.current = true;
        }
    }, []);

    useEffect(() => {
        checkSession();
    }, [checkSession]);

    return (
        <AuthContext.Provider
            value={{
                user,
                isAuthenticated: !!user,
                isLoading,
                login,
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