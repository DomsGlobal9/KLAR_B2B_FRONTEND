// src/features/authentication/AuthContainer.tsx
import React, { useState } from 'react';
import Login, { LoginResult } from './components/LoginForm';
import Signup from './components/SignupStep1'; // You'll need to create this
import { SignupStep1Data } from './types/signup.types';
import { useNavigate } from 'react-router-dom';

const AuthContainer: React.FC = () => {
  const [currentView, setCurrentView] = useState<'login' | 'signup'>('login');
  const [loginState, setLoginState] = useState<LoginResult | null>(null);
  const navigate = useNavigate();

  const handleLoginResult = (result: LoginResult) => {
    setLoginState(result);
    
    // Handle different login states
    switch (result.type) {
      case 'DASHBOARD':
        // Redirect to dashboard or show dashboard
        console.log('Redirecting to dashboard...', result.user);
        // You can use react-router to navigate
        navigate('/');
        break;
        
      case 'VERIFICATION_PENDING':
        // Show verification pending message
        console.log('Verification pending for:', result.email);
        break;
        
      case 'BLOCKED':
      case 'REJECTED':
      case 'TOO_MANY_ATTEMPTS':
        // Show error message
        console.log('Login failed:', result.reason);
        break;
        
      default:
        console.log('Login state:', result);
    }
  };

  const handleNavigateToSignup = () => {
    setCurrentView('signup');
    setLoginState(null);
  };

  const handleNavigateToLogin = () => {
    setCurrentView('login');
    setLoginState(null);
  };

  return (
    <div>
      {currentView === 'login' ? (
        <Login 
          onNavigateToSignup={handleNavigateToSignup}
          onLoginResult={handleLoginResult}
        />
      ) : (
        // Create a Signup component similar to Login
        <Signup onNavigateToLogin={handleNavigateToLogin} onNext={function (data: SignupStep1Data): void {
                      throw new Error('Function not implemented.');
                  } } />
      )}
      
      {/* Optional: Display login state messages */}
      {loginState && loginState.type !== 'DASHBOARD' && (
        <div className="fixed bottom-4 right-4 max-w-md">
          {loginState.type === 'VERIFICATION_PENDING' && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <p className="text-yellow-800">
                Verification pending for {loginState.email}. 
                {loginState.reason && ` Reason: ${loginState.reason}`}
              </p>
            </div>
          )}
          
          {(loginState.type === 'BLOCKED' || loginState.type === 'REJECTED' || loginState.type === 'TOO_MANY_ATTEMPTS') && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <p className="text-red-800">
                {loginState.reason || 'Login failed'}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AuthContainer;