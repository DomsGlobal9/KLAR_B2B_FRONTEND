import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { b2bLoginUser, b2cRegisterUser, b2cLoginVerifyOTP } from './authService';

interface AuthState {
  user: any;
  token: string | null;
  isLoading: boolean;
  isError: boolean;
  isSuccess: boolean;
  message: string;
  loginResult: any;
  _persist?: any; 
}

// Add these interfaces
interface B2CRegisterData {
  fullName: string;
  email: string;
  password: string;
  mobileNumber: string;
  otp: string;
}

interface B2CLoginVerifyData {
  email: string;
  password: string;
  otp: string;
}


const initialState: AuthState = {
  user: null,
  token: null, 
  isLoading: false,
  isError: false,
  isSuccess: false,
  message: '',
  loginResult: null,
};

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

// Add B2C Register async thunk
export const b2cRegister = createAsyncThunk(
  "auth/b2cRegister",
  async (data: B2CRegisterData, thunkAPI) => {
    try {
      const response = await b2cRegisterUser(data);
      return response;
    } catch (error: any) {
      const message = error.response?.data?.message || "Registration failed";
      return thunkAPI.rejectWithValue(message);
    }
  }
);

// Add B2C Login Verify OTP async thunk
export const b2cLoginVerify = createAsyncThunk(
  "auth/b2cLoginVerify",
  async (data: B2CLoginVerifyData, thunkAPI) => {
    try {
      const response = await b2cLoginVerifyOTP(data);
      return response;
    } catch (error: any) {
      const message = error.response?.data?.message || "OTP verification failed";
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
    },
    clearLoginResult: (state) => {
      state.loginResult = null;
    },
    clearMessages: (state) => {
      state.isError = false;
      state.isSuccess = false;
      state.message = "";
    },
  },
  extraReducers: (builder) => {
    builder
      // Existing B2B login cases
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
      // B2C Register cases
      .addCase(b2cRegister.pending, (state) => {
        state.isLoading = true;
        state.isError = false;
        state.isSuccess = false;
        state.message = "";
      })
      .addCase(b2cRegister.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isSuccess = true;
        state.message = "Registration successful";
        state.loginResult = action.payload;
      })
      .addCase(b2cRegister.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.isSuccess = false;
        state.message = action.payload as string;
      })
      // B2C Login Verify OTP cases
      .addCase(b2cLoginVerify.pending, (state) => {
        state.isLoading = true;
        state.isError = false;
        state.isSuccess = false;
        state.message = "";
      })
      .addCase(b2cLoginVerify.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isSuccess = true;
        
        const responseData = action.payload;
        const tokenData = responseData?.data?.token;
        const userData = responseData?.data?.user;
        
        if (tokenData) {
          state.token = tokenData;
        }
        state.user = userData || null;
        state.loginResult = responseData;
        state.message = "Login successful";
      })
      .addCase(b2cLoginVerify.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.isSuccess = false;
        state.message = action.payload as string;
        state.loginResult = null;
        state.user = null;
        state.token = null;
      });
  },
});

export const { logout, clearLoginResult, clearMessages } = authSlice.actions;
export default authSlice.reducer;