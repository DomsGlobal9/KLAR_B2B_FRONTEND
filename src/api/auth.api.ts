import API from './api';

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

export const b2bSignup = (payload: B2BSignupPayload) => {
  return API.post<B2BAuthResponse>('/user/auth/signup', payload);
};


export const b2bLogin = (payload: B2BLoginPayload) => {
  return API.post<B2BAuthResponse>('/user/auth/login', {
    ...payload,
    clientType: 'B2B',
  });
};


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