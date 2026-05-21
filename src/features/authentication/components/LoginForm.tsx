// src/features/authentication/components/Login.tsx
import React, { useState, useEffect } from "react";
import { Mail, Lock, Eye, EyeOff, Phone, Smartphone, CheckCircle, User, ArrowLeft } from 'lucide-react';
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

type LoginMethod = 'google' | 'mobile' | 'email';
type EmailMode = 'login' | 'signup';

export default function Login({ onNavigateToSignup, onLoginResult, disableRedirect = false }: LoginProps) {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { isLoading, isError, isSuccess, message, user, token } = useAppSelector(
    (state: RootState) => state.auth,
  );

  const [loginMethod, setLoginMethod] = useState<LoginMethod>('google');
  const [emailMode, setEmailMode] = useState<EmailMode>('login');

  // Email Login/Signup fields
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [mobileNumberSignup, setMobileNumberSignup] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  // Mobile fields
  const [mobileNumber, setMobileNumber] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpLoading, setOtpLoading] = useState(false);
  const [countdown, setCountdown] = useState(0);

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

  // Countdown timer for OTP resend
  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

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

  const handleSendOTP = async () => {
    if (!mobileNumber.trim()) {
      setError('Mobile number is required');
      return;
    }

    if (!/^\d{10}$/.test(mobileNumber.trim())) {
      setError('Please enter a valid 10-digit mobile number');
      return;
    }

    setOtpLoading(true);
    setError('');

    try {
      // TODO: Replace with your actual API endpoint for sending OTP
      // const response = await api.post('/auth/send-otp', { mobileNumber });

      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));

      setOtpSent(true);
      setCountdown(60);
      setError('');

      console.log('OTP sent to:', mobileNumber);
    } catch (err: any) {
      setError(err.message || 'Failed to send OTP. Please try again.');
    } finally {
      setOtpLoading(false);
    }
  };

  const handleMobileLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!otp.trim()) {
      setError('OTP is required');
      return;
    }

    if (!/^\d{6}$/.test(otp.trim())) {
      setError('Please enter a valid 6-digit OTP');
      return;
    }

    // Clear any existing timer
    if (redirectTimer) {
      clearTimeout(redirectTimer);
    }

    // ✅ CRITICAL FIX: Purge all stale auth state before new login
    dispatch(reduxLogout());
    persistor.purge();
    localStorage.removeItem('token');
    localStorage.removeItem('authToken');
    localStorage.removeItem('userId');
    sessionStorage.removeItem('token');
    sessionStorage.removeItem('authToken');

    // TODO: Replace with your actual API endpoint for mobile OTP verification
    // dispatch(loginWithMobileOTP({ mobileNumber, otp }));
    console.log('Mobile login with OTP:', { mobileNumber, otp });

    // For now, using existing login dispatch (you'll need to create a new action)
    dispatch(login({ email: `${mobileNumber}@temp.com`, password: otp }));
  };

  const handleEmailSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Validate inputs
    if (!fullName.trim()) {
      setError('Full name is required');
      return;
    }

    if (!email.trim()) {
      setError('Email is required');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError('Please enter a valid email address');
      return;
    }

    if (!mobileNumberSignup.trim()) {
      setError('Mobile number is required');
      return;
    }

    if (!password.trim()) {
      setError('Password is required');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    // Clear any existing timer
    if (redirectTimer) {
      clearTimeout(redirectTimer);
    }

    // ✅ CRITICAL FIX: Purge all stale auth state before new signup
    dispatch(reduxLogout());
    persistor.purge();
    localStorage.removeItem('token');
    localStorage.removeItem('authToken');
    localStorage.removeItem('userId');
    sessionStorage.removeItem('token');
    sessionStorage.removeItem('authToken');

    // TODO: Replace with your actual API endpoint for email signup
    // dispatch(signup({ fullName, email, password }));
    console.log('Email signup:', { fullName, email, password });

    // After successful signup, switch to login mode
    // For now, just show success and switch to login
    setTimeout(() => {
      setEmailMode('login');
      setError('');
      // Optionally clear form
      setFullName('');
      setEmail('');
      setMobileNumberSignup('');
      setPassword('');
      setConfirmPassword('');
    }, 1500);
  };

  const handleEmailLogin = async (e: React.FormEvent) => {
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
    dispatch(reduxLogout());
    persistor.purge();
    localStorage.removeItem('token');
    localStorage.removeItem('authToken');
    localStorage.removeItem('userId');
    sessionStorage.removeItem('token');
    sessionStorage.removeItem('authToken');

    // Dispatch login action
    dispatch(login({ email, password }));
    console.log('Email login dispatched');
  };

  const handleGoogleLogin = async () => {
    setError('');

    // Clear any existing timer
    if (redirectTimer) {
      clearTimeout(redirectTimer);
    }

    // ✅ CRITICAL FIX: Purge all stale auth state before new login
    dispatch(reduxLogout());
    persistor.purge();
    localStorage.removeItem('token');
    localStorage.removeItem('authToken');
    localStorage.removeItem('userId');
    sessionStorage.removeItem('token');
    sessionStorage.removeItem('authToken');

    try {
      // TODO: Implement Google OAuth login
      console.log('Google login initiated');
    } catch (err: any) {
      setError(err.message || 'Google login failed. Please try again.');
    }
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
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Welcome to KLAR World</h1>
            <p className="text-gray-600">Access your business travel dashboard</p>
          </div>

          {/* Login Method Selector - Only show when in email login mode or other methods */}
          {(loginMethod !== 'email' || (loginMethod === 'email' && emailMode === 'login')) && (
            <div className="mb-6">
              <div className="grid grid-cols-3 gap-2">
                {/* Google - First */}
                <button
                  type="button"
                  onClick={() => {
                    setLoginMethod('google');
                    setError('');
                  }}
                  className={`py-2 px-4 rounded-lg font-medium transition-all duration-200 ${loginMethod === 'google'
                    ? 'bg-blue-900 text-white shadow-md'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                >
                  <svg className="w-4 h-4 inline mr-2" viewBox="0 0 24 24">
                    <path
                      fill="currentColor"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="currentColor"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="currentColor"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                    />
                    <path
                      fill="currentColor"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                    />
                  </svg>
                  Google
                </button>

                {/* Mobile - Second */}
                <button
                  type="button"
                  onClick={() => {
                    setLoginMethod('mobile');
                    setError('');
                    setOtpSent(false);
                    setOtp('');
                  }}
                  className={`py-2 px-4 rounded-lg font-medium transition-all duration-200 ${loginMethod === 'mobile'
                    ? 'bg-blue-900 text-white shadow-md'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                >
                  <Smartphone className="w-4 h-4 inline mr-2" />
                  Mobile
                </button>

                {/* Email - Third */}
                <button
                  type="button"
                  onClick={() => {
                    setLoginMethod('email');
                    setEmailMode('login');
                    setError('');
                    setOtpSent(false);
                    setOtp('');
                  }}
                  className={`py-2 px-4 rounded-lg font-medium transition-all duration-200 ${loginMethod === 'email'
                    ? 'bg-blue-900 text-white shadow-md'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                >
                  <Mail className="w-4 h-4 inline mr-2" />
                  Email
                </button>
              </div>
            </div>
          )}

          {/* Google Login - First */}
          {loginMethod === 'google' && (
            <div className="space-y-6">
              <button
                type="button"
                onClick={handleGoogleLogin}
                disabled={isLoading}
                className="w-full bg-white border-2 border-gray-300 text-gray-700 py-3 rounded-lg font-medium hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 flex items-center justify-center gap-3"
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  />
                </svg>
                Continue with Google
              </button>

              <div className="text-center text-sm text-gray-500">
                <p>You'll be redirected to Google to complete your sign in</p>
              </div>
            </div>
          )}

          {/* Mobile OTP Login Form - Second */}
          {loginMethod === 'mobile' && (
            <form onSubmit={handleMobileLogin} className="space-y-6">
              {/* Mobile Number Field */}
              <div>
                <label className="block text-sm font-medium text-gray-900 mb-2">
                  Mobile Number <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="tel"
                    value={mobileNumber}
                    onChange={(e) => setMobileNumber(e.target.value.replace(/\D/g, '').slice(0, 10))}
                    placeholder="Enter 10-digit mobile number"
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition duration-200"
                    required
                    disabled={isLoading || otpSent}
                    autoComplete="tel"
                  />
                </div>
              </div>

              {/* Send OTP Button (shown before OTP is sent) */}
              {!otpSent && (
                <button
                  type="button"
                  onClick={handleSendOTP}
                  disabled={otpLoading || !mobileNumber || mobileNumber.length !== 10}
                  className="w-full bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                >
                  {otpLoading ? (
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
                  ) : (
                    'Send OTP'
                  )}
                </button>
              )}

              {/* OTP Field (shown after OTP is sent) */}
              {otpSent && (
                <>
                  <div className="animate-fadeIn">
                    <label className="block text-sm font-medium text-gray-900 mb-2">
                      Enter OTP <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <CheckCircle className="absolute left-3 top-1/2 -translate-y-1/2 text-green-500 w-5 h-5" />
                      <input
                        type="text"
                        value={otp}
                        onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                        placeholder="Enter 6-digit OTP"
                        className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition duration-200"
                        required
                        disabled={isLoading}
                        autoComplete="one-time-code"
                      />
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      OTP sent to {mobileNumber}
                    </p>
                  </div>

                  {/* Resend OTP Button */}
                  <div className="text-center">
                    <button
                      type="button"
                      onClick={handleSendOTP}
                      disabled={countdown > 0 || otpLoading}
                      className="text-sm text-blue-700 hover:text-blue-800 hover:underline focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {countdown > 0 ? `Resend OTP in ${countdown}s` : 'Resend OTP'}
                    </button>
                  </div>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={isLoading || !otp || otp.length !== 6}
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
                        Verifying...
                      </span>
                    ) : (
                      'Verify & Login'
                    )}
                  </button>
                </>
              )}
            </form>
          )}

          {/* Email Login Form - Third */}
          {loginMethod === 'email' && emailMode === 'login' && (
            <>
              <form onSubmit={handleEmailLogin} className="space-y-6">
                {/* Email Field */}
                <div>
                  <label className="block text-sm font-medium text-gray-900 mb-2">
                    Email Address <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Enter your email address"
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
                    'Login with Email'
                  )}
                </button>
              </form>

              {/* Switch to Signup */}
              <div className="mt-4 text-center">
                <p className="text-sm text-gray-600">
                  Don't have an account?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setEmailMode('signup');
                      setError('');
                      setFullName('');
                      setEmail('');
                      setMobileNumberSignup('');
                      setPassword('');
                      setConfirmPassword('');
                    }}
                    className="text-blue-700 font-medium hover:text-blue-800 hover:underline focus:outline-none"
                  >
                    Create New Account
                  </button>
                </p>
              </div>
            </>
          )}

          {/* Email Signup Form */}
          {loginMethod === 'email' && emailMode === 'signup' && (
            <>
              <button
                type="button"
                onClick={() => setEmailMode('login')}
                className="mb-4 flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                <span className="text-sm">Back to Login</span>
              </button>

              <form onSubmit={handleEmailSignup} className="space-y-4">
                {/* Full Name Field */}
                <div>
                  <label className="block text-sm font-medium text-gray-900 mb-2">
                    Full Name <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Enter your full name"
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition duration-200"
                      required
                      disabled={isLoading}
                      autoComplete="name"
                    />
                  </div>
                </div>

                {/* Email Field */}
                <div>
                  <label className="block text-sm font-medium text-gray-900 mb-2">
                    Email Address <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Enter your email address"
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition duration-200"
                      required
                      disabled={isLoading}
                      autoComplete="email"
                    />
                  </div>
                </div>

                {/* Mobile Number Field - NEW */}
                <div>
                  <label className="block text-sm font-medium text-gray-900 mb-2">
                    Mobile Number <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                      type="tel"
                      value={mobileNumberSignup}
                      onChange={(e) => setMobileNumberSignup(e.target.value.replace(/\D/g, '').slice(0, 10))}
                      placeholder="Enter 10-digit mobile number"
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition duration-200"
                      required
                      disabled={isLoading}
                      autoComplete="tel"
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
                      placeholder="Create a password (min. 6 characters)"
                      className="w-full pl-10 pr-20 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition duration-200"
                      required
                      disabled={isLoading}
                      autoComplete="new-password"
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

                {/* Confirm Password Field */}
                <div>
                  <label className="block text-sm font-medium text-gray-900 mb-2">
                    Confirm Password <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Confirm your password"
                      className="w-full pl-10 pr-20 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition duration-200"
                      required
                      disabled={isLoading}
                      autoComplete="new-password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 focus:outline-none"
                      disabled={isLoading}
                    >
                      {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>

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
                      Creating Account...
                    </span>
                  ) : (
                    'Create Account'
                  )}
                </button>
              </form>
            </>
          )}

          {/* Security Notice */}
          <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-sm text-gray-700">
              <span className="font-semibold">Security Notice:</span> For admin-level access,
              enhanced security measures are in place. Contact support if you experience any login
              issues.
            </p>
          </div>

          {/* Error Message */}
          {(error || (isError && message)) && (
            <div className="mt-4 bg-red-50 border border-red-200 rounded-lg p-4 animate-fadeIn">
              <p className="text-sm text-red-700">{error || message}</p>
            </div>
          )}

          {/* Success Message with Redirect */}
          {isSuccess && user && token && (
            <div className="mt-4 bg-green-50 border border-green-200 rounded-lg p-4 animate-fadeIn">
              <p className="text-sm text-green-700">
                Login successful! Redirecting to dashboard...
              </p>
            </div>
          )}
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