// src/features/authentication/authSlice.ts
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { b2bLoginUser } from "./authService";

interface AuthState {
    user: any;
    token: string | null;
    isLoading: boolean;
    isError: boolean;
    isSuccess: boolean;
    message: string;
    loginResult: any;
    _persist?: any; // Redux persist adds this
}

// Initial state - don't read from localStorage directly anymore
// Redux persist will handle this
const initialState: AuthState = {
    user: null,
    token: null, // Don't read from localStorage here
    isLoading: false,
    isError: false,
    isSuccess: false,
    message: "",
    loginResult: null,
};

export const login = createAsyncThunk(
    "auth/login",
    async (data: { email: string; password: string }, thunkAPI) => {
        try {
            console.log("@@@@@@@@@@@@@@@Login data we get in auth slice", data);
            const response = await b2bLoginUser(data);
            console.log(" ************************ Login response:", response);
            console.log(" @###################### Login response data:", response.data);
            console.log(" &&&&&&&&&&&&&&&&&&&&&& Login response data data:", response.data.user);
            console.log(" &&&&&&&&&&&&&&&&&&&&&& Login response data user token:", response.data.user.token);
            
            // Don't store in localStorage here - Redux persist will handle it
            // Just return the data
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
            // Just clear the state - no need to remove from localStorage manually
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
            .addCase(login.pending, (state) => {
                state.isLoading = true;
                state.isError = false;
                state.isSuccess = false;
                state.message = "";
            })
            .addCase(login.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                
                // Get user data from response
                const responseData = action.payload;
                console.log("!@!@!@!@!@@!@!@ in reducer", responseData);
                const userData = responseData?.user;
                const tokenData = responseData?.user?.token;
                
                // Set token and user data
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
            });
    },
});

export const { logout, clearLoginResult, clearMessages } = authSlice.actions;
export default authSlice.reducer;