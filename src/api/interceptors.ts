import {
  AxiosError,
  AxiosInstance,
  InternalAxiosRequestConfig,
} from "axios";

export const setupInterceptors = (axiosInstance: AxiosInstance): void => {
  axiosInstance.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
      const token = localStorage.getItem("token");

      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }

      return config;
    },
    (error: AxiosError) => Promise.reject(error)
  );

  axiosInstance.interceptors.response.use(
    (response) => response,
    (error: AxiosError) => {
      // Don't redirect if:
      // 1. It's the session check endpoint (/me)
      // 2. It's the login request itself (/login)
      // 3. We are already on the login page
      const isMeEndpoint = error.config?.url?.includes('/me');
      const isLoginRequest = error.config?.url?.includes('/login');
      const isLoginPage = window.location.pathname.includes('/login');

      if (error.response?.status === 401 && !isMeEndpoint && !isLoginRequest && !isLoginPage) {
        localStorage.removeItem("token");
        window.location.href = "/login";
      }
      return Promise.reject(error);
    }
  );
};
