import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { b2bLoginUser } from './authService';

export interface User {
  id: string;
  email: string;
  roles: string[];
  clientType: 'B2B' | 'B2C' | 'B2B2B';
  status: string;
  verificationStatus: string;
  blockReason?: string;
  pendingReason?: string;
  rejectedReason?: string;
  token?: string;
}

export interface AuthResponse {
  user: User;
  token?: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isError: boolean;
  isSuccess: boolean;
  message: string;
  loginResult: AuthResponse | null;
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
      // Clear token from localStorage so interceptor stops sending it
      localStorage.removeItem('token');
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
        
        // thunk returns response.data from b2bLoginUser which already extracts `.data`
        // so responseData = { token: string, user: {...} }  (B2BAuthResponse.data)
        const userData = responseData?.user;
        const tokenData = responseData?.token || responseData?.user?.token;
        
        if (tokenData) {
          state.token = tokenData;
          // Sync to localStorage so the axios interceptor can read it
          localStorage.setItem('token', tokenData);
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
      });
  },
});

export const { logout, clearLoginResult, clearMessages } = authSlice.actions;
export default authSlice.reducer;