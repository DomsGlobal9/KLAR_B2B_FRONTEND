import React, { useState } from 'react';
import { User, Building2, Mail, Phone, Lock, Eye, EyeOff, Shield } from 'lucide-react';
import { SignupStep1Data, SignupStep1Props } from '../types/signup.types';
import { requestSignupOTPService } from '../authService';
import LoginBackground from "../../../../public/images/login_background.png";
import OverlayImage from "../../../../public/images/OverlayImage.jpg";

export default function SignupStep1({ onNext, onNavigateToLogin }: SignupStep1Props) {
  const [formData, setFormData] = useState<SignupStep1Data>({
    businessName: '',
    businessType: '',
    contactPersonName: '',
    businessEmail: '',
    businessMobile: '',
    password: '',
    confirmPassword: '',
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);


  const [showOtpInput, setShowOtpInput] = useState(false);
  const [otp, setOtp] = useState('');
  const [isSendingOtp, setIsSendingOtp] = useState(false);
  const [otpError, setOtpError] = useState('');

  const businessTypes = [
    'Travel Agency',
    'Tour Operator',
    'Corporate',
    'Hotel Chain',
    'Hotel Partner'
  ];


  const sendOtp = async () => {
    setIsSendingOtp(true);
    setOtpError('');

    try {
      const response = await requestSignupOTPService({ email: formData.businessEmail });

      if (response.success) {
        setShowOtpInput(true);
        setIsSendingOtp(false);
        return true;
      } else {
        throw new Error(response.message || 'Failed to send OTP');
      }
    } catch (err: any) {
      let errorMessage = 'Failed to send OTP. Please try again.';

      if (err.response?.data?.message) {
        errorMessage = err.response.data.message;
      } else if (err.message) {
        errorMessage = err.message;
      }

      setOtpError(errorMessage);
      setIsSendingOtp(false);
      return false;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();


    if (showOtpInput) {
      return;
    }

    const newErrors: string[] = [];


    if (!formData.businessName.trim()) {
      newErrors.push('Business name is required');
    }

    if (!formData.businessType) {
      newErrors.push('Business type is required');
    }

    if (!formData.contactPersonName.trim()) {
      newErrors.push('Contact person name is required');
    }

    if (formData.password !== formData.confirmPassword) {
      newErrors.push('Passwords do not match');
    }

    if (formData.password.length < 6) {
      newErrors.push('Password must be at least 6 characters');
    }


    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.businessEmail)) {
      newErrors.push('Please enter a valid email address');
    }


    const mobileRegex = /^[0-9+\-\s]{10,15}$/;
    if (!mobileRegex.test(formData.businessMobile)) {
      newErrors.push('Please enter a valid mobile number');
    }

    if (newErrors.length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors([]);


    await sendOtp();
  };


  const handleVerifyOtp = () => {
    if (!otp.trim()) {
      setOtpError('Please enter the OTP');
      return;
    }

    if (otp.length !== 6) {
      setOtpError('Please enter a valid 6-digit OTP');
      return;
    }

    onNext({
      ...formData,
      otp: otp
    });
  };

  // Resend OTP
  const handleResendOtp = async () => {
    await sendOtp();
  };

  // Back to form
  const handleBackToForm = () => {
    setShowOtpInput(false);
    setOtp('');
    setOtpError('');
  };

  const updateField = (field: keyof SignupStep1Data, value: string) => {
    setFormData({ ...formData, [field]: value });
  };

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
          {!showOtpInput ? (
            <div className="w-[80%] h-[55%] rounded-3xl overflow-hidden">
              <img
                src={OverlayImage}
                alt="Boarding Pass"
                className="w-full h-full object-cover"
              />
            </div>
          ) : (
            <div className="w-[70%] h-[70%] rounded-3xl overflow-hidden">
              <img
                src={OverlayImage}
                alt="Verify Email"
                className="w-full h-full object-cover"
              />
            </div>
          )}
        </div>
      </div>

      <div className="w-full md:w-1/2 flex items-center justify-center p-8 bg-white">
        <div className="max-w-md w-full">
          <div className="mb-6">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              {showOtpInput ? 'Verify Your Email' : 'Create Your Account'}
            </h1>
            <p className="text-gray-600">
              {showOtpInput
                ? `We've sent a verification code to ${formData.businessEmail}`
                : 'Join us and start planning your dream vacation'}
            </p>
          </div>

          {!showOtpInput && (
            <div className="bg-orange-50 border-l-4 border-orange-400 p-4 mb-6">
              <p className="text-sm text-orange-800">
                <span className="font-semibold">Note:</span> Account will be subject to verification
                before activation
              </p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {!showOtpInput ? (
              <>
                {/* All the form fields */}
                <div>
                  <label className="block text-sm font-medium text-gray-900 mb-2">
                    Business Name <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                      type="text"
                      value={formData.businessName}
                      onChange={(e) => updateField('businessName', e.target.value)}
                      placeholder="Enter business name"
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                      required
                      disabled={isSendingOtp}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-900 mb-2">
                    Business Type <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <select
                      value={formData.businessType}
                      onChange={(e) => updateField('businessType', e.target.value)}
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none appearance-none bg-white"
                      required
                      disabled={isSendingOtp}
                    >
                      <option value="">Select business type</option>
                      {businessTypes.map((type) => (
                        <option key={type} value={type}>
                          {type}
                        </option>
                      ))}
                    </select>
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
                      <svg
                        className="w-5 h-5 text-gray-400"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M19 9l-7 7-7-7"
                        />
                      </svg>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-900 mb-2">
                    Contact Person Name (Admin) <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                      type="text"
                      value={formData.contactPersonName}
                      onChange={(e) => updateField('contactPersonName', e.target.value)}
                      placeholder="Enter name"
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                      required
                      disabled={isSendingOtp}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-900 mb-2">
                    Business Email <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                      type="email"
                      value={formData.businessEmail}
                      onChange={(e) => updateField('businessEmail', e.target.value)}
                      placeholder="business@example.com"
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                      required
                      disabled={isSendingOtp}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-900 mb-2">
                    Business Mobile <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                      type="tel"
                      value={formData.businessMobile}
                      onChange={(e) => updateField('businessMobile', e.target.value)}
                      placeholder="+91 1234567890"
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                      required
                      disabled={isSendingOtp}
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
                      value={formData.password}
                      onChange={(e) => updateField('password', e.target.value)}
                      placeholder="Create password"
                      className="w-full pl-10 pr-20 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                      required
                      disabled={isSendingOtp}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 text-sm"
                      disabled={isSendingOtp}
                    >
                      {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-900 mb-2">
                    Confirm Password <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      value={formData.confirmPassword}
                      onChange={(e) => updateField('confirmPassword', e.target.value)}
                      placeholder="Confirm password"
                      className="w-full pl-10 pr-20 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                      required
                      disabled={isSendingOtp}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 text-sm"
                      disabled={isSendingOtp}
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="w-5 h-5" />
                      ) : (
                        <Eye className="w-5 h-5" />
                      )}
                    </button>
                  </div>
                </div>

                {errors.length > 0 && (
                  <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                    {errors.map((error, index) => (
                      <p key={index} className="text-sm text-red-700">
                        {error}
                      </p>
                    ))}
                  </div>
                )}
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
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none text-center text-lg tracking-wider"
                      required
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
                    onClick={handleBackToForm}
                    className="text-sm text-gray-600 hover:text-gray-800 hover:underline focus:outline-none"
                    disabled={isSendingOtp}
                  >
                    ← Back to signup
                  </button>
                  <button
                    type="button"
                    onClick={handleResendOtp}
                    className="text-sm text-blue-700 hover:text-blue-800 hover:underline focus:outline-none"
                    disabled={isSendingOtp}
                  >
                    {isSendingOtp ? 'Sending...' : 'Resend OTP'}
                  </button>
                </div>

                {/* OTP Error Message */}
                {otpError && (
                  <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                    <p className="text-sm text-red-700">{otpError}</p>
                  </div>
                )}
              </>
            )}

            {/* Submit Button */}
            <button
              type={showOtpInput ? "button" : "submit"}
              onClick={showOtpInput ? handleVerifyOtp : undefined}
              disabled={isSendingOtp || (showOtpInput ? !otp : false)}
              className="w-full bg-blue-900 text-white py-3 rounded-lg font-medium hover:bg-blue-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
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
              {!isSendingOtp && (showOtpInput ? 'Verify & Continue' : 'Next')}
            </button>

            {/* Login Link - Only show when not in OTP mode */}
            {!showOtpInput && (
              <div className="text-center">
                <p className="text-gray-600">
                  Already have an account?{' '}
                  <button
                    type="button"
                    onClick={onNavigateToLogin}
                    className="text-blue-700 font-medium hover:underline"
                    disabled={isSendingOtp}
                  >
                    Login
                  </button>
                </p>
              </div>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}