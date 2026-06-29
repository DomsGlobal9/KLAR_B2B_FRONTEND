import { setItemWithTTL } from '@/utils/localStorageWithTTL';
import React, { useState, useEffect } from "react";
import { Mail, Lock, Eye, EyeOff, Shield } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../hooks/reduxHooks';
import { clearMessages, clearLoginResult, verifyLoginOTP } from '../authSlice';
import { RootState } from '../../../app/store';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { requestLoginOTPService } from '../authService';
import ForgotPassword from "./ForgotPassword";
import LoginBackground from "../../../../public/images/login_background.png";
import OverlayImage from "../../../../public/images/OverlayImage.jpg";
import KlarLogo from "../../../../public/logo/KLARBlue.png";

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
  const location = useLocation();
  const dispatch = useAppDispatch();
  const { isError, isSuccess, message, user, token } = useAppSelector(
    (state: RootState) => state.auth,
  );

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState('');
  const [redirectTimer, setRedirectTimer] = useState<ReturnType<typeof setTimeout> | null>(null);

  // OTP states
  const [showOtpInput, setShowOtpInput] = useState(false);
  const [otp, setOtp] = useState('');
  const [isSendingOtp, setIsSendingOtp] = useState(false);
  const [isVerifyingOtp, setIsVerifyingOtp] = useState(false);

  // Forgot password state
  const [showForgotPassword, setShowForgotPassword] = useState(false);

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

  // Function to get redirect path after login
  const getRedirectPath = (): string => {
    console.log('=== getRedirectPath called ===');

    // Check if it's mobile screen (width < 768px)
    const isMobile = window.innerWidth < 768;
    console.log('7. Is mobile screen?', isMobile);

    // Check sessionStorage for redirect path
    const storedRedirect = sessionStorage.getItem('redirectAfterLogin');
    console.log('1. Checking sessionStorage for redirectAfterLogin:', storedRedirect);

    if (storedRedirect && storedRedirect !== '/b2b' && storedRedirect !== '/login') {
      console.log('2. Found valid redirect path in sessionStorage:', storedRedirect);
      return storedRedirect;
    }

    // Check location state
    console.log('3. Checking location.state:', location.state);
    if (location.state && (location.state as any).from) {
      const from = (location.state as any).from;
      console.log('4. Found from in location.state:', from);
      if (typeof from === 'string' && from !== '/b2b' && from !== '/login') {
        console.log('5. Setting redirectAfterLogin in sessionStorage:', from);
        sessionStorage.setItem('redirectAfterLogin', from);
        return from;
      }
    }

    // Default redirect based on screen size
    console.log('6. No valid redirect path found');
    if (isMobile) {
      console.log('7. Mobile screen detected, redirecting to: /');
      return '/';
    } else {
      console.log('7. Desktop screen detected, redirecting to: /dashboard');
      return '/dashboard';
    }
  };

  // Handle successful login and redirect
  useEffect(() => {
    if (isSuccess && user && token) {
      console.log('=== Login Success Effect Triggered ===');
      console.log('Login successful - User:', user);
      console.log('Login successful - Token:', token);
      console.log('disableRedirect:', disableRedirect);

      // Sync token to localStorage for hotel/flight API interceptors
      setItemWithTTL('token', token, 24 * 60 * 60 * 1000);

      // First, handle user status for any specific flows
      handleUserStatus(user);

      // Then redirect after a short delay (for better UX)
      if (!disableRedirect) {
        console.log('Redirect timer started (1500ms delay)');
        const timer = setTimeout(() => {
          // Get the redirect path
          const redirectPath = getRedirectPath();
          console.log('=== FINAL REDIRECT ===');
          console.log('Redirecting to:', redirectPath);
          console.log('Full redirect URL:', window.location.origin + redirectPath);

          // Clear the stored redirect to prevent unexpected redirects
          sessionStorage.removeItem('redirectAfterLogin');
          console.log('Cleared redirectAfterLogin from sessionStorage');

          // Navigate to the original page or dashboard
          navigate(redirectPath, { replace: true });
        }, 1500);

        setRedirectTimer(timer);
      } else {
        console.log('Redirect disabled (disableRedirect=true)');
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

  // Function to send OTP using actual API
  const sendOtp = async (email: string, password: string) => {
    setIsSendingOtp(true);
    setError('');

    try {
      // Call the actual requestLoginOTPService
      const response = await requestLoginOTPService({ email, password });

      if (response.success) {
        setShowOtpInput(true);
        setIsSendingOtp(false);

        // For development: Show OTP in console (remove in production)
        if (response.otp) {
          console.log('Test OTP:', response.otp);
        }

        return true;
      } else {
        throw new Error(response.message || 'Failed to send OTP');
      }
    } catch (err: any) {
      // Handle different error response structures
      let errorMessage = 'Failed to send OTP. Please try again.';

      if (err.response?.data?.message) {
        // Backend error response: { success: false, message: "Invalid credentials" }
        errorMessage = err.response.data.message;
      } else if (err.message) {
        errorMessage = err.message;
      }

      setError(errorMessage);
      setIsSendingOtp(false);
      return false;
    }
  };

  const verifyOtpCode = async (email: string, otp: string) => {
    setIsVerifyingOtp(true);
    setError('');

    try {
      const result = await dispatch(verifyLoginOTP({ email, otp })).unwrap();

      if (result.success) {
        if (redirectTimer) {
          clearTimeout(redirectTimer);
        }
        console.log('OTP verification successful');
        setIsVerifyingOtp(false);
        return true;
      } else {
        throw new Error(result.message || 'Invalid OTP');
      }
    } catch (err: any) {
      // Handle different error response structures
      let errorMessage = 'Invalid OTP. Please try again.';

      if (err.response?.data?.message) {
        errorMessage = err.response.data.message;
      } else if (err.message) {
        errorMessage = err.message;
      }

      setError(errorMessage);
      setIsVerifyingOtp(false);
      return false;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // If OTP input is shown, verify OTP
    if (showOtpInput) {
      if (!otp.trim()) {
        setError('Please enter the OTP');
        return;
      }

      if (otp.length !== 6) {
        setError('Please enter a valid 6-digit OTP');
        return;
      }

      await verifyOtpCode(email, otp);
      return;
    }

    // Otherwise, send OTP first
    // Validate inputs
    if (!email.trim()) {
      setError('Email is required');
      return;
    }

    if (!password.trim()) {
      setError('Password is required');
      return;
    }

    // Email format validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      setError('Please enter a valid email address');
      return;
    }

    // Handle remember me - could store email in localStorage
    if (rememberMe) {
      localStorage.setItem('rememberedEmail', email);
    } else {
      localStorage.removeItem('rememberedEmail');
    }

    // Send OTP
    await sendOtp(email, password);
  };

  // Load remembered email on component mount
  useEffect(() => {
    const rememberedEmail = localStorage.getItem('rememberedEmail');
    if (rememberedEmail) {
      setEmail(rememberedEmail);
      setRememberMe(true);
    }
  }, []);

  // Reset to login form
  const handleBackToLogin = () => {
    setShowOtpInput(false);
    setOtp('');
    setError('');
  };

  // Resend OTP
  const handleResendOtp = async () => {
    if (!email || !password) {
      setError('Email and password are required');
      return;
    }
    await sendOtp(email, password);
  };

  // Handle back from forgot password
  const handleBackFromForgotPassword = () => {
    setShowForgotPassword(false);
    setError('');
  };

  // If showing forgot password, render only that component
  if (showForgotPassword) {
    return (
      <div className="min-h-screen flex">
        <div className="hidden md:block md:w-1/2 relative bg-blue-900 overflow-hidden">
          <div className="absolute inset-0">
            <img
              src={LoginBackground}
              alt="Travel"
              className="w-full h-full object-cover opacity-60"
            />
          </div>
          <div className="absolute inset-0 flex items-center justify-center p-4">
            <div className="w-[70%] h-[65%] rounded-3xl overflow-hidden">
              <img
                src={OverlayImage}
                alt="Boarding Pass"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
        <div className="w-full md:w-1/2 flex items-center justify-center p-8 bg-white">
          <ForgotPassword onBackToLogin={handleBackFromForgotPassword} />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex">
      {/* Left side image */}
      <div className="hidden md:block md:w-1/2 relative bg-blue-900 overflow-hidden">
        <div className="absolute inset-0">
          <img
            src={LoginBackground}
            alt="Travel"
            className="w-full h-full object-cover opacity-60"
          />
        </div>
        <div className="absolute inset-0 flex items-center justify-center p-4">
          <img
            src={OverlayImage}
            alt="Boarding Pass"
            className="w-[70%] h-[70%] object-contain rounded-3xl"
          />
        </div>
      </div>

      {/* Right side form */}
      <div className="w-full md:w-1/2 flex items-center justify-center p-8 bg-white">
        <div className="max-w-md w-full">
          <div className="flex justify-center mb-6 -ml-2">
            <Link to="/" className="cursor-pointer">
              <img
                src={KlarLogo}
                alt="Klar Travel"
                className="h-12 w-auto object-contain transition-transform duration-300 hover:scale-105"
              />
            </Link>
          </div>
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              {showOtpInput ? 'Enter Verification Code' : 'Hello Travel partner'}
            </h1>
            <p className="text-gray-600">
              {showOtpInput
                ? `We've sent a verification code to ${email}`
                : 'Sign in to explore and book your next adventure'}
            </p>
          </div>

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            {!showOtpInput ? (
              <>
                {/* Email Field */}
                <div>
                  <label className="block text-sm font-medium text-gray-900 mb-2">
                    Email <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                      type="text"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Enter your email"
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition duration-200"
                      required
                      disabled={isSendingOtp || isVerifyingOtp}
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
                      disabled={isSendingOtp || isVerifyingOtp}
                      autoComplete="current-password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 focus:outline-none"
                      disabled={isSendingOtp || isVerifyingOtp}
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
                      disabled={isSendingOtp || isVerifyingOtp}
                    />
                    <span className="ml-2 text-sm text-gray-700">Remember me</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowForgotPassword(true)}
                    className="text-sm text-blue-700 hover:text-blue-800 hover:underline focus:outline-none"
                    disabled={isSendingOtp || isVerifyingOtp}
                  >
                    Forgot password?
                  </button>
                </div>
              </>
            ) : (
              <>
                {/* OTP Field */}
                <div>
                  <label className="block text-sm font-medium text-gray-900 mb-2">
                    Verification Code <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Shield className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                      type="text"
                      value={otp}
                      onChange={(e) => {
                        const value = e.target.value.replace(/\D/g, '');
                        if (value.length <= 6) {
                          setOtp(value);
                        }
                      }}
                      placeholder="Enter 6-digit OTP"
                      maxLength={6}
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition duration-200 text-center text-lg tracking-wider"
                      required
                      disabled={isVerifyingOtp}
                      autoFocus
                    />
                  </div>
                  <p className="mt-2 text-sm text-gray-500">
                    Enter the 6-digit verification code sent to your email
                  </p>
                </div>

                {/* Resend OTP and Back buttons */}
                <div className="flex items-center justify-between">
                  <button
                    type="button"
                    onClick={handleBackToLogin}
                    className="text-sm text-gray-600 hover:text-gray-800 hover:underline focus:outline-none"
                    disabled={isVerifyingOtp}
                  >
                    ← Back to login
                  </button>
                  <button
                    type="button"
                    onClick={handleResendOtp}
                    className="text-sm text-blue-700 hover:text-blue-800 hover:underline focus:outline-none"
                    disabled={isSendingOtp || isVerifyingOtp}
                  >
                    {isSendingOtp ? 'Sending...' : 'Resend OTP'}
                  </button>
                </div>
              </>
            )}

            {/* Error Message */}
            {(error || (isError && message && !showOtpInput)) && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 animate-fadeIn">
                <p className="text-sm text-red-700">{error || message}</p>
              </div>
            )}

            {/* Success Message with Redirect */}
            {isSuccess && user && token && !showOtpInput && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-4 animate-fadeIn">
                <p className="text-sm text-green-700">
                  Login successful! Redirecting...
                </p>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSendingOtp || isVerifyingOtp || (showOtpInput ? !otp : false)}
              className="w-full bg-blue-900 text-white py-3 rounded-lg font-medium hover:bg-blue-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
              style={{ backgroundColor: '#234977' }}
            >
              {isSendingOtp && (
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
                  Sending OTP...
                </span>
              )}
              {isVerifyingOtp && (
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
                  Verifying...
                </span>
              )}
              {!isSendingOtp && !isVerifyingOtp && (showOtpInput ? 'Verify OTP' : 'Login')}
            </button>

            {/* Signup Link - Only show when not in OTP mode */}
            {!showOtpInput && (
              <div className="text-center">
                <p className="text-gray-600">
                  Don't have a Business account?{' '}
                  <button
                    type="button"
                    onClick={onNavigateToSignup}
                    className="text-blue-700 font-medium hover:text-blue-800 hover:underline focus:outline-none"
                    disabled={isSendingOtp || isVerifyingOtp}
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
                    disabled={isSendingOtp || isVerifyingOtp}
                  >
                    Privacy Policy
                  </button>
                  <span className="text-gray-300">|</span>
                  <button
                    type="button"
                    onClick={() => window.open('/terms-and-conditions', '_blank')}
                    className="text-gray-500 hover:text-blue-700 hover:underline focus:outline-none transition-colors"
                    disabled={isSendingOtp || isVerifyingOtp}
                  >
                    Terms of Use
                  </button>
                </div>
              </div>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}