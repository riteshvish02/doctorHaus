import { createSlice } from '@reduxjs/toolkit'

const initialState = {
    isAuthenticated: false,
    loading: false,
    message: null,
    error: null,
}

export const User = createSlice({
  name: 'User',
  initialState,
  reducers: {
   
    
  },
})

export const {
   isLoginRequest
  } = User.actions;
export default User.reducer;