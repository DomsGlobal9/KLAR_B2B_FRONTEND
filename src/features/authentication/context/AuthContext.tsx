import React from "react";
import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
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

    const login = (userData: User) => {
        setUser(userData);
    };

    const logout = async () => {
        try {
            await API.post('/b2b/auth/logout');
            // Clear client-side cookies set by the server or client
            const clearAllCookies = () => {
                if (typeof document === 'undefined') return;
                document.cookie.split(';').forEach((cookie) => {
                    const name = cookie.split('=')[0].trim();
                    // Expire the cookie for the current path and root
                    try {
                        document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/`;
                        document.cookie = `${name}=;Max-Age=0;path=/`;
                    } catch (e) {
                        // ignore
                    }
                });
            };

            clearAllCookies();
            try {
                // Also clear any common localStorage keys if used for tokens
                localStorage.removeItem('access_token');
                localStorage.removeItem('refresh_token');
            } catch (e) {
                // ignore
            }

            setUser(null);
        } catch (error) {
            console.error('Logout failed:', error);
        }
    };

    const checkSession = async () => {
        try {
            setIsLoading(true);
            console.log("Checking session...");
            const res = await API.get('/b2b/auth/me');
            console.log("Session check response:", res.data);
            if (res.data.success) {
                console.log("Session valid, user:", res.data.data.user);
                setUser(res.data.data.user);
            } else {
                console.warn("Session check returned success: false", res.data);
            }
        } catch (error: any) {
            console.error("Session check failed:", error);
            if (error.response) {
                console.error("Error status:", error.response.status);
                console.error("Error data:", error.response.data);
            }
            setUser(null);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        checkSession();
    }, []);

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
