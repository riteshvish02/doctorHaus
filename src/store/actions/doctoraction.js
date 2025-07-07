import axios from "../../utils/Axios";
import { isRequest, isDoctorFail, isDoctorSuccess, isDoctorsSuccess,isSuccess } from "../reducers/doctorReducer";
export { clearDocError, clearDocMessage ,clearDoctors} from "../reducers/doctorReducer";
import  {fetchUserProfile} from './useraction'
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
      const { data }   = await axios.get("/api/v1/doctors/find-doctor", {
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

  export const updateDoctorReview = (info, id,navigate) => async (dispatch) => {
    dispatch(isRequest());
    try {
      const token = localStorage.getItem("userToken");
  
      if (!token) {
        dispatch(isUserFail("Please login to continue"));
        navigate('/myratings')
        return;
      }
      const { data } = await axios.post(`/api/v1/doctor-reviews/update-review/${id}`,info,{
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
  
      if (data?.SuccessResponse?.success) {
        dispatch(isSuccess(data.SuccessResponse.message));
        dispatch(fetchUserProfile())
        navigate('/myratings')
      } else {
        throw new Error(
          data?.ErrorResponse?.message || "something wrong happened"
        );
      }
    } catch (error) {
      dispatch(isDoctorFail(error.message));
      navigate('/myratings')
    }
  };
  
  export const deleteDoctorReview = (id,navigate) => async (dispatch) => {
    dispatch(isRequest());
    try {
      const token = localStorage.getItem("userToken");
  
      if (!token) {
        dispatch(isUserFail("Please login to continue"));
        navigate('/myratings')
        return;
      }
      const { data } = await axios.get(`/api/v1/doctor-reviews/delete/${id}`,{
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
  
      if (data?.SuccessResponse?.success) {
        dispatch(isSuccess(data.SuccessResponse.message));
        dispatch(fetchUserProfile())
        navigate('/myratings')
      } else {
        throw new Error(
          data?.ErrorResponse?.message || "something wrong happened"
        );
      }
    } catch (error) {
      dispatch(isDoctorFail(error.message));
      navigate('/myratings')
    }
  };
  
export const updateDoctor =
  (id,info, navigate, enqueueSnackbar) => async (dispatch) => {
    dispatch(isRequest());
    try {
      const { data } = await axios.post(`/api/v1/doctors/update-doctor/${id}`, info);
      if (data?.SuccessResponse?.success) {
        dispatch(isSuccess());
        enqueueSnackbar("doctor updated successfully", { variant: "success" });
       await dispatch(fetchDoctors());
        navigate("/update/doctor");
      } else {
        throw new Error(data?.ErrorResponse?.message || "Failed to update");
      }
    } catch (error) {
      dispatch(isDoctorFail(error.message));
    }
  };
  
  
  export const deleteDoctor = (id, enqueueSnackbar) => async (dispatch) => {
    dispatch(isRequest());
    try {
      const token = localStorage.getItem("userToken");
  
      if (!token) {
        dispatch(isUserFail("Please login to continue"));
        return;
      }
      const { data } = await axios.get(`/api/v1/user/delete-user/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (data?.SuccessResponse?.success) {
        enqueueSnackbar("Doctor deleted successfully", { variant: "success" });
      } else {
        const errorMessage =
          data?.ErrorResponse?.message || "Internal server Error";
        dispatch(isDoctorFail(errorMessage));
      }
    } catch (error) {
      const errorMessage = error?.ErrorResponse?.message || error.message;
      await dispatch(isDoctorFail(errorMessage));
      enqueueSnackbar(errorMessage, { variant: "error" });
    }
  };


  
  //admin
  export const AdmincreateDoctor = (info, navigate, enqueueSnackbar) => async (dispatch) => {
    dispatch(isRequest());
    try {
      const { data } = await axios.post("/api/v1/doctors/add-doctor", info);
      if (data?.SuccessResponse?.success) {
        dispatch(isDoctorSuccess(data.SuccessResponse.data));
        enqueueSnackbar("Doctor added successfully", { variant: "success" });
      } else {
        throw new Error(data?.ErrorResponse?.message || "Failed to create");
      }
    } catch (error) {
      
      dispatch(isDoctorFail(error.message));
    }
  };

  export const  AdminupdateDoctor =
  (id,info, navigate, enqueueSnackbar) => async (dispatch) => {
    dispatch(isRequest());
    try {
      const { data } = await axios.post(`/api/v1/doctors/update-doctor/${id}`, info);
      if (data?.SuccessResponse?.success) {
        dispatch(isSuccess());
        enqueueSnackbar("doctor updated successfully", { variant: "success" });
       await dispatch(fetchDoctors());
      } else {
        throw new Error(data?.ErrorResponse?.message || "Failed to update");
      }
    } catch (error) {
      dispatch(isDoctorFail(error.message));
    }
  };

export const deleteAdminDoctor = (id, enqueueSnackbar) => async (dispatch) => {
  console.log(id,"doctorkiid");
  
    dispatch(isRequest());
    try {
      const token = localStorage.getItem("userToken");
  
      if (!token) {
        dispatch(isUserFail("Please login to continue"));
        return;
      }
      const { data } = await axios.get(`/api/v1/doctors/delete/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (data?.SuccessResponse?.success) {
        enqueueSnackbar("Doctor deleted successfully", { variant: "success" });
        dispatch(isSuccess());
      } else {
        const errorMessage =
          data?.ErrorResponse?.message || "Internal server Error";
          dispatch(isDoctorFail(errorMessage));
      }
    } catch (error) {
      const errorMessage = error?.ErrorResponse?.message || error.message;
      await dispatch(isDoctorFail(errorMessage));
      enqueueSnackbar(errorMessage, { variant: "error" });
    }
  };
export const deleteAdminDoctorReview = (id,navigate) => async (dispatch) => {
    dispatch(isRequest());
    try {
      const token = localStorage.getItem("userToken");
  
      if (!token) {
        dispatch(isUserFail("Please login to continue"));
        return;
      }
      const { data } = await axios.get(`/api/v1/doctor-reviews/delete/${id}`,{
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
  
      if (data?.SuccessResponse?.success) {
        dispatch(isSuccess(data.SuccessResponse.message));
           enqueueSnackbar("successfully completed the request", { variant: "success" });
      } else {
        throw new Error(
          data?.ErrorResponse?.message || "something wrong happened"
        );
      }
    } catch (error) {
      dispatch(isDoctorFail(error.message));
    }
  };

    export const updateAdminDoctorReview = (info, id,navigate) => async (dispatch) => {
    dispatch(isRequest());
    try {
      const token = localStorage.getItem("userToken");
  
      if (!token) {
        dispatch(isUserFail("Please login to continue"));
        return;
      }
      const { data } = await axios.post(`/api/v1/doctor-reviews/update-review/${id}`,info,{
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
  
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