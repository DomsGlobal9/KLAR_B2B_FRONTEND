// src/features/authentication/components/Login.tsx
import React, { useState, useEffect } from "react";
import { Mail, Lock, Eye, EyeOff } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../hooks/reduxHooks';
import { login, clearMessages, clearLoginResult, logout as reduxLogout } from '../authSlice';
import { RootState, persistor } from '../../../app/store';
import { useNavigate } from 'react-router-dom';

export type LoginResult =
  | { type: 'REGISTERED'; reason?: string }
  | { type: 'VERIFICATION_PENDING'; email: string; reason?: string }
  | { type: 'VERIFIED'; reason?: string }
  | { type: 'WALLET_SETUP_PENDING'; reason?: string }
  | { type: 'ACTIVE'; user?: any }
  | { type: 'REJECTED'; reason?: string }
  | { type: 'BLOCKED'; reason?: string }
  | { type: 'TOO_MANY_ATTEMPTS'; reason?: string }
  | { type: 'DASHBOARD'; user?: any };

interface LoginProps {
  onNavigateToSignup: () => void;
  onLoginResult: (result: LoginResult) => void;
  disableRedirect?: boolean;
}

export default function Login({ onNavigateToSignup, onLoginResult, disableRedirect = false }: LoginProps) {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { isLoading, isError, isSuccess, message, user, token } = useAppSelector(
    (state: RootState) => state.auth,
  );

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState('');
  const [redirectTimer, setRedirectTimer] = useState<NodeJS.Timeout | null>(null);

  // Clear messages when component mounts
  useEffect(() => {
    dispatch(clearMessages());
    dispatch(clearLoginResult());

    // Cleanup timer on unmount
    return () => {
      if (redirectTimer) {
        clearTimeout(redirectTimer);
      }
    };
  }, [dispatch]);

  // Handle successful login and redirect to dashboard
  useEffect(() => {
    if (isSuccess && user && token) {
      console.log('Login successful - User:', user);
      console.log('Login successful - Token:', token);
      // Sync token to localStorage for hotel/flight API interceptors
      localStorage.setItem('token', token);
      // First, handle user status for any specific flows
      handleUserStatus(user);

      // Then redirect to dashboard after a short delay (for better UX)
      if (!disableRedirect) {
        const timer = setTimeout(() => {
          navigate('/dashboard', { replace: true });
        }, 1500);

        setRedirectTimer(timer);
      }
    }
  }, [isSuccess, user, token, navigate, disableRedirect]);

  // Handle error from Redux
  useEffect(() => {
    if (isError && message) {
      setError(message);
    }
  }, [isError, message]);

  const handleUserStatus = (user: any) => {
    console.log(user, 'user details');

    // Check if user needs to go through any specific flow before dashboard
    switch (user.status) {
      case 'VERIFICATION_PENDING':
        onLoginResult({
          type: 'VERIFICATION_PENDING',
          email: user.email,
          reason: user.pendingReason,
        });
        break;

      case 'BLOCKED':
        onLoginResult({
          type: 'BLOCKED',
          reason: user.blockReason,
        });
        break;

      case 'TOO_MANY_ATTEMPTS':
        onLoginResult({
          type: 'TOO_MANY_ATTEMPTS',
          reason: user.blockReason,
        });
        break;

      case 'REJECTED':
        onLoginResult({
          type: 'REJECTED',
          reason: user.rejectedReason,
        });
        break;

      case 'ACTIVE':
        if (user.verificationStatus === 'APPROVED') {
          // This will go to dashboard via the useEffect above
          onLoginResult({ type: 'DASHBOARD', user });
        } else {
          // Handle case where active but not approved
          onLoginResult({ type: 'VERIFICATION_PENDING', email: user.email });
        }
        break;

      default:
        // Fallback to dashboard
        onLoginResult({ type: 'DASHBOARD', user });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Validate inputs
    if (!email.trim()) {
      setError('Email is required');
      return;
    }

    if (!password.trim()) {
      setError('Password is required');
      return;
    }

    // Handle remember me - could store email in localStorage
    if (rememberMe) {
      localStorage.setItem('rememberedEmail', email);
    } else {
      localStorage.removeItem('rememberedEmail');
    }

    // Clear any existing timer
    if (redirectTimer) {
      clearTimeout(redirectTimer);
    }
    // ✅ CRITICAL FIX: Purge all stale auth state before new login
    // This ensures old JWT/user data never bleeds into the new session
    dispatch(reduxLogout());       // reset Redux auth state
    persistor.purge();             // wipe redux-persist from localStorage
    localStorage.removeItem('token');
    localStorage.removeItem('authToken');
    localStorage.removeItem('userId');
    sessionStorage.removeItem('token');
    sessionStorage.removeItem('authToken');

    // Dispatch login action
    dispatch(login({ email, password }));
    console.log('$$$$$$$$$$$$$Login dispatched');
  };

  // Load remembered email on component mount
  useEffect(() => {
    const rememberedEmail = localStorage.getItem('rememberedEmail');
    if (rememberedEmail) {
      setEmail(rememberedEmail);
      setRememberMe(true);
    }
  }, []);

  return (
    <div className="min-h-screen flex">
      {/* Left side image */}
      <div className="hidden md:block md:w-1/2 relative bg-blue-900">
        <img
          src="https://images.pexels.com/photos/1008155/pexels-photo-1008155.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2"
          alt="Travel"
          className="absolute inset-0 w-full h-full object-cover opacity-80"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-blue-900/50 to-transparent"></div>
        <div className="absolute bottom-0 left-0 p-12 text-white">
          <h2 className="text-4xl font-bold mb-4">Welcome Back!</h2>
          <p className="text-lg opacity-90">
            Access your B2B travel portal and manage your business efficiently.
          </p>
        </div>
      </div>

      {/* Right side form */}
      <div className="w-full md:w-1/2 flex items-center justify-center p-8 bg-white">
        <div className="max-w-md w-full">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">B2B Partner Login</h1>
            <p className="text-gray-600">Access your business travel dashboard</p>
          </div>

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Email Field */}
            <div>
              <label className="block text-sm font-medium text-gray-900 mb-2">
                Email or Mobile Number <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email or mobile"
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition duration-200"
                  required
                  disabled={isLoading}
                  autoComplete="email"
                />
              </div>
            </div>

            {/* Password Field */}
            <div>
              <label className="block text-sm font-medium text-gray-900 mb-2">
                Password <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full pl-10 pr-20 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition duration-200"
                  required
                  disabled={isLoading}
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 focus:outline-none"
                  disabled={isLoading}
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            {/* Remember Me & Forgot Password */}
            <div className="flex items-center justify-between">
              <label className="flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500 cursor-pointer"
                  disabled={isLoading}
                />
                <span className="ml-2 text-sm text-gray-700">Remember me</span>
              </label>
              <button
                type="button"
                className="text-sm text-blue-700 hover:text-blue-800 hover:underline focus:outline-none"
                disabled={isLoading}
              >
                Forgot password?
              </button>
            </div>

            {/* Security Notice */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <p className="text-sm text-gray-700">
                <span className="font-semibold">Security Notice:</span> For admin-level access,
                enhanced security measures are in place. Contact support if you experience any login
                issues.
              </p>
            </div>

            {/* Error Message */}
            {(error || (isError && message)) && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 animate-fadeIn">
                <p className="text-sm text-red-700">{error || message}</p>
              </div>
            )}

            {/* Success Message with Redirect */}
            {isSuccess && user && token && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-4 animate-fadeIn">
                <p className="text-sm text-green-700">
                  Login successful! Redirecting to dashboard...
                </p>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-blue-900 text-white py-3 rounded-lg font-medium hover:bg-blue-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
            >
              {isLoading ? (
                <span className="flex items-center justify-center">
                  <svg
                    className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                  Logging in...
                </span>
              ) : (
                'Login'
              )}
            </button>

            {/* Signup Link */}
            <div className="text-center">
              <p className="text-gray-600">
                Don't have a Business account?{' '}
                <button
                  type="button"
                  onClick={onNavigateToSignup}
                  className="text-blue-700 font-medium hover:text-blue-800 hover:underline focus:outline-none"
                  disabled={isLoading}
                >
                  Create New Account
                </button>
              </p>
              {/* Privacy Policy & Terms of Use Links */}
              <div className="mt-4 flex items-center justify-center gap-4 text-sm">
                <button
                  type="button"
                  onClick={() => window.open('/privacy-policy', '_blank')}
                  className="text-gray-500 hover:text-blue-700 hover:underline focus:outline-none transition-colors"
                  disabled={isLoading}
                >
                  Privacy Policy
                </button>
                <span className="text-gray-300">|</span>
                <button
                  type="button"
                  onClick={() => window.open('/terms-and-conditions', '_blank')}
                  className="text-gray-500 hover:text-blue-700 hover:underline focus:outline-none transition-colors"
                  disabled={isLoading}
                >
                  Terms of Use
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

const styles = `
  @keyframes fadeIn {
    from {
      opacity: 0;
      transform: translateY(-10px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
  
  .animate-fadeIn {
    animation: fadeIn 0.3s ease-in-out;
  }
`;
