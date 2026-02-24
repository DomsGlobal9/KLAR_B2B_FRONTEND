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
}

const initialState: AuthState = {
    user: null,
    token: localStorage.getItem("token"),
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
            
            // Check the actual response structure from your API
            // Based on your authService, the token is in response.data.data.token
            if (response?.data?.user?.token) {
                localStorage.setItem("token", response.data.user.token);
                localStorage.setItem("user", JSON.stringify(response.data.user));
            }
            
            return response.data; // Return the data part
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
            localStorage.removeItem("token");
            localStorage.removeItem("user");
            localStorage.removeItem("rememberedEmail");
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
                
                // Get user data from response - adjust based on your API response structure
                const responseData = action.payload;
                console.log("!@!@!@!@!@@!@!@ in reducer",responseData);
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