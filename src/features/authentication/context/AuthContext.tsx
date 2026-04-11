// src/features/authentication/context/AuthContext.tsx
import { createContext, useContext, useEffect, ReactNode, useCallback, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { RootState } from '../../../app/store';
import { logout as reduxLogout } from '../../../features/authentication/authSlice';
import API from '../../../api/api';
import { tokenStore } from '../../../utils/tokenStore';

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
    const navigate = useNavigate();
    const hasCheckedSession = useRef(false);

    // Get auth state from Redux (now persisted)
    const { user, token, isLoading } = useSelector((state: RootState) => state.auth);

    // Add redirect effect
    // useEffect(() => {
    //     if (isSuccess && user && token) {
    //         navigate('/dashboard'); // Redirect to dashboard
    //     }
    // }, [isSuccess, user, token, navigate]);

    const logout = async () => {
        try {
            await API.post('/b2b/auth/logout');
            localStorage.removeItem('token'); // Clear token for API interceptors
            dispatch(reduxLogout());
            navigate('/login'); // Redirect to login after logout
        } catch (error) {
            console.error('Logout failed:', error);
            localStorage.removeItem('token');
            dispatch(reduxLogout());
            navigate('/login');
        }
    };

    const checkSession = useCallback(async () => {
        if (hasCheckedSession.current) return;

        if (!token) {
            hasCheckedSession.current = true;
            return;
        }

        try {
            const res = await API.get('/b2b/auth/validate', { 
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });
            

            if (res.data?.success && res.data?.data?.user) {
                console.log('Session is valid');
            }
        } catch (error: any) {
            if (error.response?.status === 401) {
                dispatch(reduxLogout());
                navigate('/login');
            } else if (error.response?.status !== 401) {
                console.error('Session check failed:', error);
            }
        } finally {
            hasCheckedSession.current = true;
        }
    }, [dispatch, token, navigate]);

    // Sync token to localStorage AND tokenStore whenever token changes (including on rehydration)
    useEffect(() => {
        if (token) {
            localStorage.setItem('token', token);
            tokenStore.setToken(token);
        } else {
            localStorage.removeItem('token');
            tokenStore.setToken(null);
        }
    }, [token]);

    useEffect(() => {
        checkSession();
    }, [checkSession]);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!token && !!user,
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
