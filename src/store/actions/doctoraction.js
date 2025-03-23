import axios from "../../utils/Axios";
import { isRequest, isDoctorFail, isDoctorSuccess, isDoctorsSuccess } from "../reducers/doctorReducer";
export const createDoctor = (info, navigate, enqueueSnackbar) => async (dispatch) => {
    dispatch(isRequest());
    try {
      const { data } = await axios.post("/api/v1/doctors/add-doctor", info);
      if (data?.SuccessResponse?.success) {
        dispatch(isDoctorSuccess(data.SuccessResponse.data));
        enqueueSnackbar("doctor added successfully", { variant: "success" });
        navigate("/");
      } else {
        throw new Error(data?.ErrorResponse?.message || "Failed to create");
      }
    } catch (error) {
      dispatch(isDoctorFail(error.message));
    }
  };
  
  export const fetchDoctors = () => async (dispatch) => {
    dispatch(isRequest());
    try {
      const { data } = await axios.get("/api/v1/doctors/get-doctor");
      if (data?.SuccessResponse?.success) {
        dispatch(isDoctorsSuccess(data.SuccessResponse.data));
      } else {
        throw new Error(data?.ErrorResponse?.message || "Failed to fetch doctors");
      }
    } catch (error) {
      dispatch(isDoctorFail(error.message));
    }
  };
  
  export const fetchSingleDoctor = (id) => async (dispatch) => {
    dispatch(isRequest());
    try {
      const { data } = await axios.get(`/api/v1/doctors/get-doctor/${id}`);
      if (data?.SuccessResponse?.success) {
        dispatch(isDoctorSuccess(data.SuccessResponse.data));
      } else {
        throw new Error(data?.ErrorResponse?.message || "Failed to fetch doctor");
      }
    } catch (error) {
      dispatch(isDoctorFail(error.message));
    }
  };
  