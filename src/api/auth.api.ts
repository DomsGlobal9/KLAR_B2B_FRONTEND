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

// ============= RM (RELATIONSHIP MANAGER) INTERFACES =============
export interface CreateRMPayload {
  memberName: string;
  email: string;
  password: string;
  mobile: string;
  role: string;
}

export interface VerifyCreateRMOTPPayload {
  memberName: string;
  email: string;
  password: string;
  mobile: string;
  role: string;
  otp: string;
}

export interface RMResponse {
  success: boolean;
  message: string;
  data: {
    id: string;
    memberName: string;
    email: string;
    mobile: string;
    role: string;
    createdBy: string;
    createdAt: string;
  };
}

export interface UpdateRMPayload {
  memberName?: string;
  email?: string;
  password?: string;
  mobile?: string;
  role?: string;
  status?: 'ACTIVE' | 'INACTIVE';
}

export interface UpdateRMResponse {
  success: boolean;
  message: string;
  data: {
    id: string;
    memberName: string;
    email: string;
    mobile: string;
    role: string;
    updatedBy: string;
    updatedAt: string;
  };
}

export interface RM {
  id: string;
  memberName: string;
  email: string;
  mobile: string;
  role: string;
  status: 'active' | 'inactive' | 'pending';
  blockReason?: string;
  createdBy: {
    _id: string;
    email: string;
    memberName: string;
  } | string;
  createdAt: string;
  updatedAt: string;
}

export interface GetAllRMsResponse {
  success: boolean;
  message: string;
  data: RM[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
  };
}

export interface GetRMByIdResponse {
  success: boolean;
  message: string;
  data: RM;
}

export interface RMStatsResponse {
  success: boolean;
  message: string;
  data: {
    total: number;
    active: number;
    inactive: number;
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

/**
 * RM (Relationship Manager) APIs
 */
export const createRM = (payload: CreateRMPayload) => {
  return API.post<{ success: boolean; message: string; data: { email: string } }>(
    '/user/rm/create',
    payload
  );
};

export const verifyCreateRMOTP = (payload: VerifyCreateRMOTPPayload) => {
  return API.post<RMResponse>('/user/rm/verify-create-otp', payload);
};

export const updateRM = (rmId: string, payload: UpdateRMPayload) => {
  return API.put<UpdateRMResponse>(`/user/rm/update/${rmId}`, payload);
};

export const getAllRMs = (params?: {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
}) => {
  const queryParams = new URLSearchParams();
  if (params?.page) queryParams.append('page', params.page.toString());
  if (params?.limit) queryParams.append('limit', params.limit.toString());
  if (params?.search) queryParams.append('search', params.search);
  if (params?.status) queryParams.append('status', params.status);

  const queryString = queryParams.toString();
  const url = `/user/rm${queryString ? `?${queryString}` : ''}`;

  return API.get<GetAllRMsResponse>(url);
};

export const getRMById = (rmId: string) => {
  return API.get<GetRMByIdResponse>(`/user/rm/${rmId}`);
};

export const getRMStats = () => {
  return API.get<RMStatsResponse>('/user/rm/stats');
};