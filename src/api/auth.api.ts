import API from './api';

// B2B Signup Payload Interface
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
  confirmPassword?: string; // Optional, for frontend validation
}

// B2B Login Payload Interface
export interface B2BLoginPayload {
  email: string;
  password: string;
}

// API Response Interfaces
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
      token?: string;  // backend also embeds token inside user object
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

// B2B Signup API
export const b2bSignup = (payload: B2BSignupPayload) => {
  return API.post<B2BAuthResponse>('/b2b/auth/signup', payload);
};

// B2B Login API
export const b2bLogin = (payload: B2BLoginPayload) => {
  return API.post<B2BAuthResponse>('/b2b/auth/login', {
    ...payload,
    clientType: 'B2B',
  });
};
