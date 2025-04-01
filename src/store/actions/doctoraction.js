import axios from "../../utils/Axios";
import { isRequest, isDoctorFail, isDoctorSuccess, isDoctorsSuccess,isSuccess } from "../reducers/doctorReducer";
export { clearError, clearMessage ,clearDoctors} from "../reducers/doctorReducer";
import { isUserFail } from "../reducers/usersReducer";
export const createDoctor = (info, navigate, enqueueSnackbar) => async (dispatch) => {
    dispatch(isRequest());
    try {
      const { data } = await axios.post("/api/v1/doctors/add-doctor", info);
      if (data?.SuccessResponse?.success) {
        dispatch(isDoctorSuccess(data.SuccessResponse.data));
        enqueueSnackbar("Doctor added successfully", { variant: "success" });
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
  
  export const addDoctorReview = (info, id) => async (dispatch) => {
    dispatch(isRequest());
    try {
      const token = localStorage.getItem("userToken");
  
      if (!token) {
        dispatch(isUserFail("Please login to continue"));
        return;
      }
      const { data } = await axios.post(`/api/v1/doctor-reviews/${id}`,info,{
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      console.log(data, "rate data");
  
      if (data?.SuccessResponse?.success) {
        dispatch(isSuccess(data.SuccessResponse.message));
      } else {
        throw new Error(
          data?.ErrorResponse?.message || "something wrong happened"
        );
      }
    } catch (error) {
      dispatch(isDoctorFail(error.message));
    }
  };

  export const searchDoctors = (searchQuery) => async (dispatch) => {
    dispatch(isRequest());
    try {
      const { data } = await axios.get("/api/v1/doctors/find-doctor", {
        params: searchQuery, // Send search parameters in the query string
      });
  
      if (data?.SuccessResponse?.success !== false) {
        dispatch(isDoctorsSuccess(data.SuccessResponse.data));
      } else {
        throw new Error(data?.ErrorResponse?.message || "Failed to fetch doctors");
      }
    } catch (error) {
      dispatch(isDoctorFail(error.message));
    }
  };