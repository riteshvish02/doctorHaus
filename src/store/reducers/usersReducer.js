import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  user: null,
  loading: false,
  isAuthenticated: false,
  error: null,
  message: null,
};

export const userSlice = createSlice({
  name: 'User',
  initialState,
  reducers: {
    isLoginRequest: (state) => {
      state.loading = true;
      state.isAuthenticated = false;
    },
    isLoginSuccess: (state, action) => {
      state.loading = false;
      state.isAuthenticated = true;
      state.user = action.payload;
      state.error = null;
    },
    
    isUserSuccess: (state, action) => {
        state.loading = false;
        state.isAuthenticated = true;
        state.user = action.payload;
        state.error = null;
    },
    isLoginFail: (state, action) => {
      state.loading = false;
      state.isAuthenticated = false;
      state.error = action.payload;
    },
    isRequest: (state, action) => {
        state.loading = true;
    },
    isRegisterSuccess: (state, action) => {
      state.loading = false;
      state.isAuthenticated = true;
      state.error = null;
      state.user = action.payload;
    },
    isRegisterFail: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
    logoutUser: (state) => {
      state.user = null;
      state.isAuthenticated = false;
      state.loading = false;
      state.error = null;
    },
  },
});

export const {
  isLoginRequest,
  isLoginSuccess,
  isLoginFail,
  isRequest,
  isRegisterSuccess,
  isRegisterFail,
  logoutUser,
  isUserSuccess,
 
} = userSlice.actions;

export default userSlice.reducer;
