import API from './api';

export interface UserProfile {
  firstName: string;
  lastName: string;
  email: string;
  mobile: string;
  profilePhoto?: string;
  businessProfile?: {
    contactPerson: string;
    businessMobile: string;
  };
}

export interface ProfileResponse {
  success: boolean;
  message?: string;
  data?: {
    user: UserProfile;
  };
}

export interface UpdateProfilePayload {
  firstName: string;
  lastName: string;
  mobile: string;
}

// Get Current User Profile
export const getMyProfile = () => {
  return API.get<ProfileResponse>('/b2b/auth/me');
};

// Update User Profile
export const updateProfile = (payload: UpdateProfilePayload) => {
  return API.put<ProfileResponse>('/b2b/auth/profile', payload);
};
