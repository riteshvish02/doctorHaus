import axios from "../../utils/Axios";
import {
  isRequest,
  isSuccess,
  isHospitalFail,
  isHospitalSuccess,
  isHospitalsSuccess,
  isSearchSuccess,
} from "../reducers/hospitalReducer";
export { clearError, clearMessage ,clearHospitals} from "../reducers/hospitalReducer";
import { isUserFail } from "../reducers/usersReducer";
export const createHospital =
  (info, navigate, enqueueSnackbar) => async (dispatch) => {
    dispatch(isRequest());
    try {
      const { data } = await axios.post("/api/v1/hospitals/add-hospital", info);
      if (data?.SuccessResponse?.success) {
        dispatch(isHospitalSuccess(data.SuccessResponse.data));
        enqueueSnackbar("Hospital added successfully", { variant: "success" });
        navigate("/");
      } else {
        throw new Error(data?.ErrorResponse?.message || "Failed to create");
      }
    } catch (error) {
      dispatch(isHospitalFail(error.message));
    }
  };

export const fetchHospitals = () => async (dispatch) => {
  dispatch(isRequest());
  try {
    const { data } = await axios.get("/api/v1/hospitals/get-hospital");
    if (data?.SuccessResponse?.success) {
      dispatch(isHospitalsSuccess(data.SuccessResponse.data));
    } else {
      throw new Error(
        data?.ErrorResponse?.message || "Failed to fetch hospitals"
      );
    }
  } catch (error) {
    dispatch(isHospitalFail(error.message));
  }
};

export const fetchSingleHospital = (id) => async (dispatch) => {
  dispatch(isRequest());
  try {
    const { data } = await axios.get(`/api/v1/hospitals/get-hospital/${id}`);
    if (data?.SuccessResponse?.success) {
      dispatch(isHospitalSuccess(data.SuccessResponse.data));
    } else {
      throw new Error(
        data?.ErrorResponse?.message || "Failed to fetch hospital"
      );
    }
  } catch (error) {
    dispatch(isHospitalFail(error.message));
  }
};
export const addHospitalReview = (info, id) => async (dispatch) => {
  dispatch(isRequest());
  try {
    const token = localStorage.getItem("userToken");

    if (!token) {
      dispatch(isUserFail("Please login to continue"));
      return;
    }
    const { data } = await axios.post(`/api/v1/hospital-reviews/${id}`,info,{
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
    dispatch(isHospitalFail(error.message));
  }
};

export const searchHospitals = (searchQuery) => async (dispatch) => {
  dispatch(isRequest());
  try {
    const { data } = await axios.get("/api/v1/hospitals/find-hospitals", {
      params: searchQuery, // Send search parameters in the query string
    });

    if (data?.SuccessResponse?.success !== false) {
      dispatch(isHospitalsSuccess(data.SuccessResponse.data));
    } else {
      throw new Error(data?.ErrorResponse?.message || "Failed to fetch hospitals");
    }
  } catch (error) {
    dispatch(isHospitalFail(error.message));
  }
};