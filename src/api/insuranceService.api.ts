// import axios from "axios";

// const token = localStorage.getItem("token");

// export const apiClient = axios.create({
//   baseURL: import.meta.env.VITE_SEARCH_INSURANCE_API_URL,
//   withCredentials: false,
//   headers: {
//     "Content-Type": "application/json",
//     "Authorization": `Bearer ${token}`
//   }
// });

// export const searchInsurancePackages = async (payload: any) => {
//   try {
//     const response = await apiClient.post("/search", payload);
//     console.log("30Insurance search response:", response);
//     return response.data;
//   } catch (error: any) {
//     console.error("Insurance search failed:", error?.response || error);
//     throw error;
//   }
// };




















import axios from "axios";

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_SEARCH_INSURANCE_API_URL,
  withCredentials: false,
  headers: {
    "Content-Type": "application/json",
  },
});

// Add a request interceptor to get the token fresh every time
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export const searchInsurancePackages = async (payload: any) => {
  try {
    const response = await apiClient.post("/search", payload);
    return response.data;
  } catch (error: any) {
    // Log the actual error response from the server to see WHY it's 400
    console.error("Server validation error:", error?.response?.data);
    throw error;
  }
};