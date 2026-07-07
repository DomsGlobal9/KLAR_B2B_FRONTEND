import {
  B2BAuthResponse,
  B2BLoginPayload,
  B2BSignupPayload,
  Company,
  CreateCompanyPayload,
  CreateRMPayload,
  GetAllCompaniesResponse,
  GetAllRMsResponse,
  GetCompanyByIdResponse,
  GetRMByIdResponse,
  RequestLoginOTPPayload,
  RequestLoginOTPResponse,
  RequestSignupOTPPayload,
  RequestSignupOTPResponse,
  RMResponse,
  RMStatsResponse,
  UpdateCompanyPayload,
  UpdateCompanyResponse,
  UpdateRMPayload,
  UpdateRMResponse,
  VerifyCreateCompanyPayload,
  VerifyCreateRMOTPPayload,
  VerifyLoginOTPPayload,
  VerifyLoginOTPResponse,
  VerifySignupOTPPayload,
  VerifySignupOTPResponse,
} from '@/types/auth.type';
import API from './api';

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
    payload,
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

// ============= COMPANY API CALLS =============

/**
 * Send OTP for company creation
 */
export const createCompany = (payload: CreateCompanyPayload) => {
  return API.post<{ success: boolean; message: string; data: { email: string } }>(
    '/user/company/create',
    payload,
  );
};

/**
 * Verify OTP and create sub-company
 */
export const verifyCreateCompany = (payload: VerifyCreateCompanyPayload) => {
  return API.post<{ success: boolean; message: string; data: Company }>(
    '/user/company/verify-create-otp',
    payload,
  );
};

/**
 * Get all sub-companies created by this B2B_ADMIN
 */
export const getAllCompanies = (params?: {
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
  const url = `/user/company${queryString ? `?${queryString}` : ''}`;

  return API.get<GetAllCompaniesResponse>(url);
};

/**
 * Get sub-company by ID
 */
export const getCompanyById = (companyId: string) => {
  return API.get<GetCompanyByIdResponse>(`/user/company/${companyId}`);
};

/**
 * Update sub-company
 */
export const updateCompany = (companyId: string, payload: UpdateCompanyPayload) => {
  return API.put<UpdateCompanyResponse>(`/user/company/update/${companyId}`, payload);
};

/**
 * Forgot Password APIs
 */
export const requestForgotPasswordOTP = async (payload: { email: string; mobile: string }) => {
  const response = await API.post<{ success: boolean; message: string; otp: string }>(
    '/user/auth/forgot-password/request-otp',
    payload,
  );
  return response.data;
};

export const verifyForgotPasswordOTP = async (payload: { email: string; otp: string }) => {
  const response = await API.post<{ success: boolean; message: string; resetToken: string }>(
    '/user/auth/forgot-password/verify-otp',
    payload,
  );
  return response.data;
};

export const resetPassword = async (payload: {
  resetToken: string;
  newPassword: string;
  confirmPassword: string;
}) => {
  const response = await API.post<{ success: boolean; message: string }>(
    '/user/auth/forgot-password/reset',
    payload,
  );
  return response.data;
};

/**
 * Change Password API
 * Allows authenticated users to change their password
 */
export const changePassword = async (payload: {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}) => {
  const response = await API.post<{ success: boolean; message: string }>(
    '/user/auth/change-password',
    payload,
  );
  return response.data;
};