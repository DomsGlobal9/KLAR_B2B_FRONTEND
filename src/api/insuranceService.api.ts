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
    console.error("Server validation error:", error?.response?.data);
    throw error;
  }
};





export const reviewInsurancePlan = async (payload: { pli: any[] }) => {
  try {
    const response = await apiClient.post("/review", payload);
    return response.data;
  } catch (error: any) {
    console.error("Provider Error Detail:", error?.response?.data?.details || error?.response?.data);
    throw error;
  }
};






export const bookInsurancePlan = async (payload: any) => {
  try {
    const response = await apiClient.post("/book", payload);
    return response.data;
  } catch (error: any) {
    console.error("Booking Error:", error?.response?.data);
    throw error;
  }
};

export const getInsuranceBookingDetails = async (bookingId: string) => {
  try {
    const response = await apiClient.post("/booking-details", { bookingId });
    return response.data;
  } catch (error: any) {
    console.error("Booking Details Error:", error?.response?.data);
    throw error;
  }
};

/**
 * Fetches insurance booking details from the database using the unique MongoDB _id.
 * Endpoint: GET /bookings/:id
 */
export const getInsuranceBookingDetailsFromDb = async (id: string) => {
  try {
    const response = await apiClient.get(`/bookings/${id}`);
    return response.data;
  } catch (error: any) {
    console.error("Database Booking Fetch Error:", error?.response?.data || error.message);
    throw error;
  }
};







