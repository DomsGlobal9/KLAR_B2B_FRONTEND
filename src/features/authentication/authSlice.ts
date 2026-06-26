import { setItemWithTTL, getItemWithTTL, removeItem as removeTTLItem } from '@/utils/localStorageWithTTL';
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import {
  b2bLoginUser,
  requestSignupOTPService,
  verifySignupOTPService,
  requestLoginOTPService,
  verifyLoginOTPService
} from './authService';

interface AuthState {
  user: any;
  token: string | null;
  isLoading: boolean;
  isError: boolean;
  isSuccess: boolean;
  message: string;
  loginResult: any;
  signupData: any; 
  otpRequestId: string | null;
  _persist?: any;
}

const initialState: AuthState = {
  user: null,
  token: null,
  isLoading: false,
  isError: false,
  isSuccess: false,
  message: '',
  loginResult: null,
  signupData: null,
  otpRequestId: null,
};

/**
 * ============= LOGIN THUNKS =============
 */
export const login = createAsyncThunk(
  "auth/login",
  async (data: { email: string; password: string }, thunkAPI) => {
    try {
      const response = await b2bLoginUser(data);
      return response.data;
    } catch (error: any) {
      const message = error.response?.data?.message || "Login failed";
      return thunkAPI.rejectWithValue(message);
    }
  }
);

export const requestLoginOTP = createAsyncThunk(
  "auth/requestLoginOTP",
  async (data: { email: string; password: string }, thunkAPI) => {
    try {
      const response = await requestLoginOTPService(data);
      return response;
    } catch (error: any) {
      const message = error.response?.data?.message || "Failed to send OTP";
      return thunkAPI.rejectWithValue(message);
    }
  }
);

export const verifyLoginOTP = createAsyncThunk(
  "auth/verifyLoginOTP",
  async (data: { email: string; otp: string }, thunkAPI) => {
    try {
      const response = await verifyLoginOTPService(data);
      return response;
    } catch (error: any) {
      const message = error.response?.data?.message || "OTP verification failed";
      return thunkAPI.rejectWithValue(message);
    }
  }
);

/**
 * ============= SIGNUP THUNKS =============
 */
export const requestSignupOTP = createAsyncThunk(
  "auth/requestSignupOTP",
  async (data: { email: string }, thunkAPI) => {
    try {
      const response = await requestSignupOTPService(data);
      return response;
    } catch (error: any) {
      const message = error.response?.data?.message || "Failed to send OTP";
      return thunkAPI.rejectWithValue(message);
    }
  }
);

export const verifySignupOTP = createAsyncThunk(
  "auth/verifySignupOTP",
  async (data: any, thunkAPI) => {
    try {
      const response = await verifySignupOTPService(data);
      return response;
    } catch (error: any) {
      const message = error.response?.data?.message || "Signup verification failed";
      return thunkAPI.rejectWithValue(message);
    }
  }
);

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    logout: (state) => {
      state.user = null;
      state.token = null;
      state.loginResult = null;
      state.isSuccess = false;
      state.isError = false;
      state.otpRequestId = null;
      state.signupData = null;
    },
    clearLoginResult: (state) => {
      state.loginResult = null;
    },
    clearMessages: (state) => {
      state.isError = false;
      state.isSuccess = false;
      state.message = "";
    },
    clearOTPRequest: (state) => {
      state.otpRequestId = null;
    },
    setSignupData: (state, action) => {
      state.signupData = action.payload;
    },
    clearSignupData: (state) => {
      state.signupData = null;
    },
  },
  extraReducers: (builder) => {
    builder
      
    /**
     * ============= LOGIN CASES =============
     */
      .addCase(login.pending, (state) => {
        state.isLoading = true;
        state.isError = false;
        state.isSuccess = false;
        state.message = "";
      })
      .addCase(login.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isSuccess = true;
        const responseData = action.payload;
        const userData = responseData?.user;
        const tokenData = responseData?.user?.token;
        if (tokenData) {
          state.token = tokenData;
        }
        state.user = userData || null;
        state.loginResult = responseData;
        state.message = "Login successful";
      })
      .addCase(login.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.isSuccess = false;
        state.message = action.payload as string;
        state.loginResult = null;
        state.user = null;
        state.token = null;
      })
      
      /**
       * Request Login OTP
       */
      .addCase(requestLoginOTP.pending, (state) => {
        state.isLoading = true;
        state.isError = false;
        state.message = "";
      })
      .addCase(requestLoginOTP.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isSuccess = true;
        state.message = action.payload.message || "OTP sent successfully";
        state.otpRequestId = action.payload.otp || null;
      })
      .addCase(requestLoginOTP.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.isSuccess = false;
        state.message = action.payload as string;
      })
      
      /**
       *  Verify Login OTP
       */
      .addCase(verifyLoginOTP.pending, (state) => {
        state.isLoading = true;
        state.isError = false;
        state.message = "";
      })
      .addCase(verifyLoginOTP.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isSuccess = true;
        state.token = action.payload.data.token;
        state.user = action.payload.data.user;
        state.loginResult = action.payload;
        state.message = action.payload.message || "Login successful";
        state.otpRequestId = null;
        setItemWithTTL('token', action.payload.data.token, 24 * 60 * 60 * 1000);
      })
      .addCase(verifyLoginOTP.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.isSuccess = false;
        state.message = action.payload as string;
      })
      
      // ============= SIGNUP CASES =============
      /**
       * Request Signup OTP
       */
      .addCase(requestSignupOTP.pending, (state) => {
        state.isLoading = true;
        state.isError = false;
        state.message = "";
      })
      .addCase(requestSignupOTP.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isSuccess = true;
        state.message = action.payload.message || "OTP sent successfully";
        state.otpRequestId = action.payload.otp || null;
      })
      .addCase(requestSignupOTP.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.isSuccess = false;
        state.message = action.payload as string;
      })
      
      /**
       * Verify Signup OTP
       */
      .addCase(verifySignupOTP.pending, (state) => {
        state.isLoading = true;
        state.isError = false;
        state.message = "";
      })
      .addCase(verifySignupOTP.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isSuccess = true;
        state.message = action.payload.message || "Signup successful";
        state.otpRequestId = null;
        state.signupData = null;
      })
      .addCase(verifySignupOTP.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.isSuccess = false;
        state.message = action.payload as string;
      });
  },
});

export const { 
  logout, 
  clearLoginResult, 
  clearMessages, 
  clearOTPRequest,
  setSignupData,
  clearSignupData 
} = authSlice.actions;
export default authSlice.reducer;