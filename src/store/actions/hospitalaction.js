import axios from "../../utils/Axios";
import { isRequest, isHospitalFail, isHospitalSuccess, isHospitalsSuccess } from "../reducers/hospitalReducer";
export {clearError} from '../reducers/hospitalReducer';
export const createHospital = (info, navigate, enqueueSnackbar) => async (dispatch) => {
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
        throw new Error(data?.ErrorResponse?.message || "Failed to fetch hospitals");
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
        throw new Error(data?.ErrorResponse?.message || "Failed to fetch hospital");
      }
    } catch (error) {
      dispatch(isHospitalFail(error.message));
    }
  };
  