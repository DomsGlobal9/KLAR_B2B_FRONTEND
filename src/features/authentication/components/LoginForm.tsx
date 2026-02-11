import React from "react";
import { useState } from 'react';
import { Mail, Lock, Eye, EyeOff } from 'lucide-react';
import { b2bLogin } from "../../../api/auth.api";


export type LoginResult =
  | { type: "REGISTERED"; reason?: string }
  | { type: "VERIFICATION_PENDING"; email: string; reason?: string }
  | { type: "VERIFIED"; reason?: string }
  | { type: "WALLET_SETUP_PENDING"; reason?: string }
  | { type: "ACTIVE"; user?: any }
  | { type: "REJECTED"; reason?: string }
  | { type: "BLOCKED"; reason?: string }
  | { type: "TOO_MANY_ATTEMPTS"; reason?: string }
  | { type: "DASHBOARD"; user?: any };

interface LoginProps {
  onNavigateToSignup: () => void;
  onLoginResult: (result: LoginResult) => void;
}


export default function Login({ onNavigateToSignup, onLoginResult }: LoginProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await b2bLogin({ email, password });
      const { user } = res.data.data;

      console.log(res.data.data.user, "user details");

      if (user.status === "VERIFICATION_PENDING") {
        onLoginResult({ type: "VERIFICATION_PENDING", email: user.email, reason: user.pendingReason });
        return;
      }

      if (user.status === "BLOCKED") {
        onLoginResult({ type: "BLOCKED", reason: user.blockReason });
        return;
      }

      if (user.status === "TOO_MANY_ATTEMPTS") {
        onLoginResult({ type: "TOO_MANY_ATTEMPTS", reason: user.blockReason });
        return;
      }

      if (user.status === "REJECTED") {
        onLoginResult({ type: "REJECTED", reason: user.rejectedReason });
        return;
      }

      if (user.status === "ACTIVE" && user.verificationStatus === "APPROVED") {
        onLoginResult({ type: "DASHBOARD", user });
        return;
      }

      // fallback → dashboard
      onLoginResult({ type: "DASHBOARD", user });

    } catch (err: any) {
      setError(err.response?.data?.message || "Invalid login credentials");
    } finally {
      setLoading(false);
    }
  };



  return (
    <div className="min-h-screen flex">
      <div className="hidden md:block md:w-1/2 relative">
        <img
          src="https://images.pexels.com/photos/1008155/pexels-photo-1008155.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2"
          alt="Travel"
          className="absolute inset-0 w-full h-full object-cover"
        />
      </div>

      <div className="w-full md:w-1/2 flex items-center justify-center p-8 bg-white">
        <div className="max-w-md w-full">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">B2B Partner Login</h1>
            <p className="text-gray-600">Access your business travel dashboard</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">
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
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  required
                />
              </div>
            </div>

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
                  className="w-full pl-10 pr-20 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 text-sm"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
                <span className="ml-2 text-sm text-gray-700">Remember me</span>
              </label>
              <button type="button" className="text-sm text-blue-700 hover:underline">
                Forgot password?
              </button>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <p className="text-sm text-gray-700">
                <span className="font-semibold">Security Notice:</span> For admin-level access, enhanced security measures are
                in place. Contact support if you experience any login issues.
              </p>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <p className="text-sm text-red-700">{error}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-900 text-white py-3 rounded-lg font-medium hover:bg-blue-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Logging in...' : 'Login'}
            </button>

            <div className="text-center">
              <p className="text-gray-600">
                Don't have an Business account?{' '}
                <button
                  type="button"
                  onClick={onNavigateToSignup}
                  className="text-blue-700 font-medium hover:underline"
                >
                  Create New Account
                </button>
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
