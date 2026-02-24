import axios from "axios";
import { b2bLogin, B2BLoginPayload, B2BAuthResponse } from "../../api/auth.api";

const AUTH_API_URL = `${import.meta.env.VITE_BACKEND_AUTH_URL}/api/auth/`;

// Original loginUser for regular auth (if needed)
export const loginUser = async (data: { email: string; password: string }) => {
  const response = await axios.post(AUTH_API_URL + "login", data);

  if (response.data.token) {
    localStorage.setItem("token", response.data.token);
  }

  return response.data;
};

// New B2B login service
export const b2bLoginUser = async (data: B2BLoginPayload): Promise<B2BAuthResponse> => {
  try {
    const response = await b2bLogin(data);
    
    // Store token if login successful
    if (response.data.data.token) {
      localStorage.setItem("token", response.data.data.token);
      localStorage.setItem("user", JSON.stringify(response.data.data.user));
    }
    
    return response.data;
  } catch (error: any) {
    throw error;
  }
};