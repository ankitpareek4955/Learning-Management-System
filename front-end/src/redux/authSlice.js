import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import Cookies from "js-cookie";
import { API_BASE_URL } from "../config/api";

// API Base URL
const API_URL = `${API_BASE_URL}/api/auth`;
const isHttps = typeof window !== "undefined" && window.location.protocol === "https:";

function persistSession(token, user) {
  if (!token || !user) return;
  Cookies.set("token", token, { expires: 7, secure: isHttps });
  Cookies.set("user", JSON.stringify(user), { expires: 7, secure: isHttps });
}

// ✅ Send OTP (Email or Mobile)
export const sendOtp = createAsyncThunk(
  "auth/sendOtp",
  async ({ identifier, channel, purpose }, { rejectWithValue }) => {
    try {
      const response = await axios.post(`${API_URL}/send-otp`, {
        identifier,
        channel,
        purpose,
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || { message: "Failed to send OTP" });
    }
  }
);

// ✅ Verify OTP (Registration)
export const verifyOtp = createAsyncThunk(
  "auth/verifyOtp",
  async ({ identifier, channel, purpose, otp }, { rejectWithValue }) => {
    try {
      const response = await axios.post(`${API_URL}/verify-otp`, {
        identifier,
        channel,
        purpose,
        otp,
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || { message: "Failed to verify OTP" });
    }
  }
);

// ✅ Register User
export const registerUser = createAsyncThunk(
  "auth/registerUser",
  async (userData, { rejectWithValue }) => {
    try {
      const response = await axios.post(`${API_URL}/register`, userData);
      const { token, user } = response.data;
      persistSession(token, user);
      return { token, user };
    } catch (error) {
      return rejectWithValue(error.response?.data || { message: "Registration failed" });
    }
  }
);

// ✅ Login User (Email or Mobile + Password)
export const loginUser = createAsyncThunk(
  "auth/loginUser",
  async (userData, { rejectWithValue }) => {
    try {
      const response = await axios.post(`${API_URL}/login`, userData);
      const { token, user } = response.data;
      persistSession(token, user);
      return { token, user };
    } catch (error) {
      return rejectWithValue(error.response?.data || { message: "Login failed" });
    }
  }
);

// ✅ Passwordless Login with OTP (Email or Mobile)
export const loginWithOtp = createAsyncThunk(
  "auth/loginWithOtp",
  async ({ identifier, channel, otp }, { rejectWithValue }) => {
    try {
      const response = await axios.post(`${API_URL}/login-otp`, {
        identifier,
        channel,
        otp,
      });
      const { token, user } = response.data;
      persistSession(token, user);
      return { token, user };
    } catch (error) {
      return rejectWithValue(error.response?.data || { message: "OTP login failed" });
    }
  }
);

// ✅ Forgot Password — request a reset link by email
export const forgotPassword = createAsyncThunk(
  "auth/forgotPassword",
  async (email, { rejectWithValue }) => {
    try {
      const response = await axios.post(`${API_URL}/forgot-password`, { email });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || { message: "Request failed" });
    }
  }
);

// ✅ Reset Password — consume the token from the emailed link
export const resetPassword = createAsyncThunk(
  "auth/resetPassword",
  async ({ token, newPassword }, { rejectWithValue }) => {
    try {
      const response = await axios.post(`${API_URL}/reset-password/${token}`, { newPassword });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || { message: "Reset failed" });
    }
  }
);

// ✅ Logout User
export const logoutUser = createAsyncThunk("auth/logoutUser", async () => {
  Cookies.remove("token");
  Cookies.remove("user");
  return null;
});

// ✅ Change Password
export const changePassword = createAsyncThunk(
  "auth/changePassword",
  async (passwordData, { getState, rejectWithValue }) => {
    try {
      const token = getState().auth.token;
      const response = await axios.post(`${API_URL}/change-password`, passwordData, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || { message: "Failed to change password" });
    }
  }
);

// Auth Slice
const storedUser = Cookies.get("user") ? JSON.parse(Cookies.get("user")) : null;
const storedToken = Cookies.get("token") || null;

const authSlice = createSlice({
  name: "auth",
  initialState: {
    user: storedUser,
    token: storedToken,
    loading: false,
    error: null,
    success: false,
    forgotPasswordLoading: false,
    forgotPasswordMessage: null,
    forgotPasswordError: null,
    resetPasswordLoading: false,
    resetPasswordSuccess: false,
    resetPasswordError: null,
  },
  reducers: {
    resetAuthState: (state) => {
      state.success = false;
      state.error = null;
    },
    resetForgotPasswordState: (state) => {
      state.forgotPasswordMessage = null;
      state.forgotPasswordError = null;
    },
    resetResetPasswordState: (state) => {
      state.resetPasswordSuccess = false;
      state.resetPasswordError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(registerUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        state.user = action.payload.user;
        state.token = action.payload.token;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        state.user = action.payload.user;
        state.token = action.payload.token;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(loginWithOtp.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginWithOtp.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        state.user = action.payload.user;
        state.token = action.payload.token;
      })
      .addCase(loginWithOtp.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null;
        state.token = null;
        state.success = false;
      })
      .addCase(changePassword.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(changePassword.fulfilled, (state) => {
        state.loading = false;
        state.success = true;
      })
      .addCase(changePassword.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(forgotPassword.pending, (state) => {
        state.forgotPasswordLoading = true;
        state.forgotPasswordMessage = null;
        state.forgotPasswordError = null;
      })
      .addCase(forgotPassword.fulfilled, (state, action) => {
        state.forgotPasswordLoading = false;
        state.forgotPasswordMessage = action.payload.message;
      })
      .addCase(forgotPassword.rejected, (state, action) => {
        state.forgotPasswordLoading = false;
        state.forgotPasswordError = action.payload;
      })
      .addCase(resetPassword.pending, (state) => {
        state.resetPasswordLoading = true;
        state.resetPasswordSuccess = false;
        state.resetPasswordError = null;
      })
      .addCase(resetPassword.fulfilled, (state) => {
        state.resetPasswordLoading = false;
        state.resetPasswordSuccess = true;
      })
      .addCase(resetPassword.rejected, (state, action) => {
        state.resetPasswordLoading = false;
        state.resetPasswordError = action.payload;
      });
  },
});

export const { resetAuthState, resetForgotPasswordState, resetResetPasswordState } = authSlice.actions;
export default authSlice.reducer;
