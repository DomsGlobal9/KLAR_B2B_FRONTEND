import axios from 'axios';
import { b2bLogin, B2BLoginPayload, B2BAuthResponse, b2cRegister, requestSignupOTP, RequestSignupOTPPayload, RequestSignupOTPResponse } from '../../api/auth.api';

const AUTH_API_URL = `${import.meta.env.VITE_BACKEND_AUTH_URL}`;

export const loginUser = async (data: { email: string; password: string }) => {
  const response = await axios.post(AUTH_API_URL + 'login', data);
  return response.data;
};

/**
 * B2B login service (password validation only)
 */
export const b2bLoginUser = async (data: B2BLoginPayload): Promise<B2BAuthResponse> => {
  try {
    const response = await b2bLogin(data);

    // Don't store in localStorage here - Redux persist will handle it
    // Just return the response
    return response.data;
  } catch (error: any) {
    throw error;
  }
};

// B2C Register service
export const b2cRegisterUser = async (data: {
  fullName: string;
  email: string;
  password: string;
  mobileNumber: string;
  otp: string;
}): Promise<any> => {
  try {
    const response = await b2cRegister(data);
    return response.data;
  } catch (error: any) {
    throw error;
  }
};

// B2C Login Verify OTP service
export const b2cLoginVerifyOTP = async (data: any) => {
  try {
    const response = await axios.post(`http://localhost:5039/user/auth/b2c/login/verify-otp`, data);
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const requestSignupOTPService = async (data: RequestSignupOTPPayload): Promise<RequestSignupOTPResponse> => {
  try {
    const response = await requestSignupOTP(data);
    return response.data;
  } catch (error: any) {
    throw error;
  }
};