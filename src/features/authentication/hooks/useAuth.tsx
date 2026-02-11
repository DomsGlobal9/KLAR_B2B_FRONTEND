import React from "react";
import { ReactNode } from 'react';
import { AuthProvider as ContextAuthProvider, useAuthContext, User } from '../context/AuthContext';

export type { User };

export const useAuth = () => {
    return useAuthContext();
};

interface AuthProviderProps {
    children: ReactNode;
}

export const AuthProvider = ({ children }: AuthProviderProps) => {
    return <ContextAuthProvider>{children}</ContextAuthProvider>;
};
