import axios from 'axios';
import {
  b2bLogin,
  B2BLoginPayload,
  B2BAuthResponse,
  requestSignupOTP,
  verifySignupOTP,
  requestLoginOTP,
  verifyLoginOTP,
  RequestSignupOTPPayload,
  RequestSignupOTPResponse,
  VerifySignupOTPPayload,
  VerifySignupOTPResponse,
  RequestLoginOTPPayload,
  RequestLoginOTPResponse,
  VerifyLoginOTPPayload,
  VerifyLoginOTPResponse,
} from '../../api/auth.api';

const AUTH_API_URL = `${import.meta.env.VITE_BACKEND_AUTH_URL}/api/auth/`;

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
    return response.data;
  } catch (error: any) {
    throw error;
  }
};

/**
 * ============= SIGNUP OTP SERVICES =============
 */
export const requestSignupOTPService = async (
  data: RequestSignupOTPPayload,
): Promise<RequestSignupOTPResponse> => {
  try {
    const response = await requestSignupOTP(data);
    return response.data;
  } catch (error: any) {
    throw error;
  }
};

export const verifySignupOTPService = async (
  data: VerifySignupOTPPayload,
): Promise<VerifySignupOTPResponse> => {
  try {
    const response = await verifySignupOTP(data);
    return response.data;
  } catch (error: any) {
    throw error;
  }
};

/**
 * ============= LOGIN OTP SERVICES =============
 */
export const requestLoginOTPService = async (
  data: RequestLoginOTPPayload,
): Promise<RequestLoginOTPResponse> => {
  try {
    const response = await requestLoginOTP(data);
    return response.data;
  } catch (error: any) {
    throw error;
  }
};

export const verifyLoginOTPService = async (
  data: VerifyLoginOTPPayload,
): Promise<VerifyLoginOTPResponse> => {
  try {
    const response = await verifyLoginOTP(data);
    return response.data;
  } catch (error: any) {
    throw error;
  }
};
