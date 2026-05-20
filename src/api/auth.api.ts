import API from './api';

// ============= EXISTING INTERFACES =============
export interface B2BSignupPayload {
  businessName: string;
  businessType: string;
  contactPerson: string;
  businessEmail: string;
  businessMobile: string;
  password: string;
  gstNumber?: string;
  panNumber?: string;
  address: string;
  city: string;
  country: string;
  confirmPassword?: string;
}

export interface B2BLoginPayload {
  email: string;
  password: string;
}

export interface B2BAuthResponse {
  user: any;
  token: string | null;
  success: boolean;
  message: string;
  data: {
    token: string;
    user: {
      id: string;
      email: string;
      businessName: string;
      businessType: string;
      contactPerson: string;
      businessMobile: string;
      status: 'VERIFICATION_PENDING' | 'ACTIVE' | 'BLOCKED' | 'REJECTED' | 'TOO_MANY_ATTEMPTS';
      verificationStatus?: 'PENDING' | 'APPROVED' | 'REJECTED';
      pendingReason?: string;
      blockReason?: string;
      rejectedReason?: string;
      createdAt: string;
    };
  };
}

// ============= SIGNUP OTP INTERFACES =============
export interface RequestSignupOTPPayload {
  email: string;
}

export interface RequestSignupOTPResponse {
  success: boolean;
  message: string;
  otp?: string; 
}

export interface VerifySignupOTPPayload {
  email: string;
  otp: string;
  businessName: string;
  businessType: string;
  contactPerson: string;
  businessMobile: string;
  password: string;
  gstNumber?: string;
  panNumber?: string;
  address: string;
  city: string;
  country: string;
}

export interface VerifySignupOTPResponse {
  success: boolean;
  message: string;
  data: {
    status: string;
  };
}

// ============= LOGIN OTP INTERFACES =============
export interface RequestLoginOTPPayload {
  email: string;
  password: string;
}

export interface RequestLoginOTPResponse {
  success: boolean;
  message: string;
  otp?: string; // For testing only
}

export interface VerifyLoginOTPPayload {
  email: string;
  otp: string;
}

export interface VerifyLoginOTPResponse {
  success: boolean;
  message: string;
  data: {
    token: string;
    user: {
      id: string;
      email: string;
      roles: string[];
      clientType: string;
      status: string;
    };
  };
}

// ============= API CALLS =============

/**
 * Signup OTP APIs
 */
export const requestSignupOTP = (payload: RequestSignupOTPPayload) => {
  return API.post<RequestSignupOTPResponse>('/user/auth/signup/request-otp', payload);
};

export const verifySignupOTP = (payload: VerifySignupOTPPayload) => {
  return API.post<VerifySignupOTPResponse>('/user/auth/signup/verify-otp', payload);
};

/**
 * Login OTP APIs
 */
export const requestLoginOTP = (payload: RequestLoginOTPPayload) => {
  return API.post<RequestLoginOTPResponse>('/user/auth/login/request-otp', payload);
};

export const verifyLoginOTP = (payload: VerifyLoginOTPPayload) => {
  return API.post<VerifyLoginOTPResponse>('/user/auth/login/verify-otp', payload);
};

/**
 * Legacy APIs (keep for reference)
 */
export const b2bSignup = (payload: B2BSignupPayload) => {
  return API.post<B2BAuthResponse>('/user/auth/signup', payload);
};

export const b2bLogin = (payload: B2BLoginPayload) => {
  return API.post<B2BAuthResponse>('/user/auth/login', {
    ...payload,
    clientType: 'B2B',
  });
};