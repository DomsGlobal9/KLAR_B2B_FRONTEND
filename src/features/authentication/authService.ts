// src/features/authentication/authService.ts
import axios from "axios";
import { b2bLogin, B2BLoginPayload, B2BAuthResponse } from "../../api/auth.api";

const AUTH_API_URL = `${import.meta.env.VITE_BACKEND_AUTH_URL}/api/auth/`;

export const loginUser = async (data: { email: string; password: string }) => {
  const response = await axios.post(AUTH_API_URL + "login", data);
  return response.data;
};

// New B2B login service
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