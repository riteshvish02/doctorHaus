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
    isUserSuccess: (state, action) => {
        state.loading = false;
        state.isAuthenticated = true;
        state.user = action.payload;
        state.error = null;
    },
    isUserFail: (state, action) => {
      state.loading = false;
      state.isAuthenticated = false;
      state.error = action.payload;
    },
    isRequest: (state, action) => {
        state.loading = true;
    },
   
    logoutUser: (state) => {
      state.user = null;
      state.isAuthenticated = false;
      state.loading = false;
      state.error = null;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
});

export const {
  isLoginRequest,
  isUserFail,
  isRequest,
  logoutUser,
  isUserSuccess,
  clearError
 
} = userSlice.actions;

export default userSlice.reducer;
