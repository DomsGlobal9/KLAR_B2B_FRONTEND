// src/features/authentication/AuthContainer.tsx
import React, { useState } from 'react';
import Login, { LoginResult } from './components/LoginForm';
import Signup from './components/SignupStep1';
import SignupStep2 from './components/SignupStep2';
import VerificationPending from './components/Auth/VerificationPending';
import { SignupStep1Data } from './types/signup.types';
import { useNavigate, useLocation } from 'react-router-dom';

const AuthContainer: React.FC = () => {
  const [currentView, setCurrentView] = useState<
    'login' | 'signup' | 'signup-step2' | 'verification-pending'
  >('login');
  const [step1Data, setStep1Data] = useState<SignupStep1Data | null>(null);
  const [loginState, setLoginState] = useState<LoginResult | null>(null);
  const navigate = useNavigate();
  const location = useLocation();

  const handleLoginResult = (result: LoginResult) => {
    setLoginState(result);

    switch (result.type) {
      case 'DASHBOARD':
        console.log('Redirecting to dashboard...', result.user);
        const from = (location.state as any)?.from?.pathname || '/';
        const search = (location.state as any)?.from?.search || '';
        navigate(from + search, { replace: true });
        break;

      case 'VERIFICATION_PENDING':
        console.log('Verification pending for:', result.email);
        break;

      case 'BLOCKED':
      case 'REJECTED':
      case 'TOO_MANY_ATTEMPTS':
        console.log('Login failed:', result.reason);
        break;

      default:
        console.log('Login state:', result);
    }
  };

  const handleSignupStep1 = (data: SignupStep1Data) => {
    setStep1Data(data);
    setCurrentView('signup-step2');
  };

  const handleSignupStep2Success = () => {
    setCurrentView('verification-pending');
  };

  const handleNavigateToSignup = () => {
    setCurrentView('signup');
    setLoginState(null);
  };

  const handleNavigateToLogin = () => {
    setCurrentView('login');
    setStep1Data(null);
    setLoginState(null);
  };

  const handleGoToLogin = () => {
    setCurrentView('login');
    setStep1Data(null);
    setLoginState(null);
  };

  return (
    <div className="relative">
      {loginState && loginState.type === 'VERIFICATION_PENDING' && (
        <div className="fixed top-0 left-0 right-0 z-50 flex justify-center pt-4">
          <div className="bg-gradient-to-r from-purple-500 via-pink-500 to-red-500 rounded-lg px-8 py-4 shadow-2xl animate-pulse">
            <div className="flex items-center gap-3">
              <div className="flex gap-1">
                <span className="w-2 h-2 bg-white rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                <span className="w-2 h-2 bg-white rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                <span className="w-2 h-2 bg-white rounded-full animate-bounce"></span>
              </div>
              <p className="text-white font-semibold text-lg tracking-wide">
                Verifying your OTP .....
              </p>
            </div>
          </div>
        </div>
      )}

      {currentView === 'login' && (
        <Login onNavigateToSignup={handleNavigateToSignup} onLoginResult={handleLoginResult} />
      )}

      {currentView === 'signup' && (
        <Signup onNext={handleSignupStep1} onNavigateToLogin={handleNavigateToLogin} />
      )}

      {currentView === 'signup-step2' && step1Data && (
        <SignupStep2 step1Data={step1Data} onSuccess={handleSignupStep2Success} />
      )}

      {currentView === 'verification-pending' && (
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
          <VerificationPending onGoToDashboard={handleGoToLogin} />
        </div>
      )}

      {(loginState && loginState.type !== 'DASHBOARD' && loginState.type !== 'VERIFICATION_PENDING') && (
        <div className="fixed bottom-4 right-4 max-w-md">
          {(loginState.type === 'BLOCKED' ||
            loginState.type === 'REJECTED' ||
            loginState.type === 'TOO_MANY_ATTEMPTS') && (
              <div className="bg-gradient-to-r from-red-500 to-red-600 rounded-lg p-4 shadow-xl">
                <p className="text-white font-medium">{loginState.reason || 'Login failed'}</p>
              </div>
            )}
        </div>
      )}
    </div>
  );
};

export default AuthContainer;