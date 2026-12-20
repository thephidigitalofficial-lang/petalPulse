import { createSlice } from '@reduxjs/toolkit';

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    token: null,
    user: null,
    pendingUserId: null,
    devOtp: null,
    isHydrated: false,
  },
  reducers: {
    setPendingUser(state, action) {
      const { userId, otp } = action.payload;
      state.pendingUserId = userId;
      state.devOtp = otp;
      if (typeof window !== 'undefined') {
        sessionStorage.setItem('pp_pending_uid', userId);
        sessionStorage.setItem('pp_dev_otp', otp);
      }
    },
    setCredentials(state, action) {
      const { token, user } = action.payload;
      state.token = token;
      state.user = user;
      state.pendingUserId = null;
      state.devOtp = null;
      if (typeof window !== 'undefined') {
        localStorage.setItem('pp_token', token);
        localStorage.setItem('pp_user', JSON.stringify(user));
        sessionStorage.removeItem('pp_pending_uid');
        sessionStorage.removeItem('pp_dev_otp');
      }
    },
    logout(state) {
      state.token = null;
      state.user = null;
      state.pendingUserId = null;
      state.devOtp = null;
      if (typeof window !== 'undefined') {
        localStorage.removeItem('pp_token');
        localStorage.removeItem('pp_user');
      }
    },
    updateUser(state, action) {
      state.user = action.payload;
      if (typeof window !== 'undefined') {
        localStorage.setItem('pp_user', JSON.stringify(action.payload));
      }
    },
    hydrateAuth(state) {
      if (typeof window === 'undefined') return;
      state.token = localStorage.getItem('pp_token') || null;
      const raw = localStorage.getItem('pp_user');
      state.user = raw ? JSON.parse(raw) : null;
      state.pendingUserId = sessionStorage.getItem('pp_pending_uid') || null;
      state.devOtp = sessionStorage.getItem('pp_dev_otp') || null;
      state.isHydrated = true;
    },
  },
});

export const { setPendingUser, setCredentials, logout, hydrateAuth, updateUser } = authSlice.actions;
export default authSlice.reducer;
