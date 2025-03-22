import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  hospital: null,
  hospitals: [],
  loading: false,
  error: null,
  message: null,
};

export const hospitalSlice = createSlice({
  name: "Hospital",
  initialState,
  reducers: {
    isHospitalSuccess: (state, action) => {
      state.loading = false;
      state.hospital = action.payload;
      state.error = null;
    },
    isHospitalFail: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
    isHospitalsSuccess: (state, action) => {
      state.loading = false;
      state.hospitals = action.payload;
      state.error = null;
    },
    isRequest: (state, action) => {
      state.loading = true;
    },
    clearError: (state) => {
      state.error = null;
    },
    clearHospital: (state) => {
      state.hospital = null;
    },
  },
});

export const { 
    isHospitalFail,
    isHospitalSuccess,
    isHospitalsSuccess,
    isRequest,
    clearError,
    clearHospital } =
  hospitalSlice.actions;

export default hospitalSlice.reducer;
