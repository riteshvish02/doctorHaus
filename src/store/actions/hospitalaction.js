import axios from "../../utils/Axios";
import {
  isRequest,
  isSuccess,
  isHospitalFail,
  isHospitalSuccess,
  isHospitalsSuccess,
  isSearchSuccess,
} from "../reducers/hospitalReducer";
export { clearHosError, clearHosMessage ,clearHospitals} from "../reducers/hospitalReducer";
import  {fetchUserProfile} from './useraction'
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
      dispatch(fetchUserProfile())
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

export const updateHospitalReview = (info, id,navigate) => async (dispatch) => {
  dispatch(isRequest());
  try {
    const token = localStorage.getItem("userToken");

    if (!token) {
      dispatch(isUserFail("Please login to continue"));
      navigate('/myratings')
      return;
    }
    const { data } = await axios.post(`/api/v1/hospital-reviews/update-review/${id}`,info,{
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
    dispatch(isHospitalFail(error.message));
    navigate('/myratings')
  }
};

export const deleteHospitalReview = (id,navigate) => async (dispatch) => {
  dispatch(isRequest());
  try {
    const token = localStorage.getItem("userToken");

    if (!token) {
      dispatch(isUserFail("Please login to continue"));
      navigate('/myratings')
      return;
    }
    const { data } = await axios.get(`/api/v1/hospital-reviews/delete/${id}`,{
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
    dispatch(isHospitalFail(error.message));
    navigate('/myratings')
  }
};

export const updateHospital =
  (id,info, navigate, enqueueSnackbar) => async (dispatch) => {
    dispatch(isRequest());
    try {
      const { data } = await axios.post(`/api/v1/hospitals/update-hospital/${id}`, info);
      if (data?.SuccessResponse?.success) {
        dispatch(isSuccess());
        enqueueSnackbar("Hospital updated successfully", { variant: "success" });
       await dispatch(fetchHospitals());
        navigate("/update/hospital");
      } else {
        throw new Error(data?.ErrorResponse?.message || "Failed to update");
      }
    } catch (error) {
      dispatch(isHospitalFail(error.message));
    }
  };

   export const deleteHospital = (id, enqueueSnackbar) => async (dispatch) => {
      dispatch(isRequest());
      try {
        const token = localStorage.getItem("userToken");
    
        if (!token) {
          dispatch(isHospitalFail("Please login to continue"));
          return;
        }
        const { data } = await axios.get(`/api/v1/hospitals/delete-hospital/${id}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        if (data?.SuccessResponse?.success) {
          enqueueSnackbar("Hospital deleted successfully", { variant: "success" });
        } else {
          const errorMessage =
            data?.ErrorResponse?.message || "Internal server Error";
          dispatch(isHospitalFail(errorMessage));
        }
      } catch (error) {
        const errorMessage = error?.ErrorResponse?.message || error.message;
        await dispatch(isHospitalFail(errorMessage));
        enqueueSnackbar(errorMessage, { variant: "error" });
      }
    };
  
//admin

  export const AdmincreateHospital = (info, navigate, enqueueSnackbar) => async (dispatch) => {
    dispatch(isRequest());
    try {
      const { data } = await axios.post("/api/v1/hospitals/add-hospital", info);
      if (data?.SuccessResponse?.success) {
        dispatch(isHospitalSuccess(data.SuccessResponse.data));
        enqueueSnackbar("Hospital added successfully", { variant: "success" });
      } else {
        throw new Error(data?.ErrorResponse?.message || "Failed to create");
      }
    } catch (error) {
      
      dispatch(isHospitalFail(error.message));
    }
  };

  export const  AdminupdateHospital =
  (id,info, navigate, enqueueSnackbar) => async (dispatch) => {
    dispatch(isRequest());
    try {
      const { data } = await axios.post(`/api/v1/hospitals/update-hospital/${id}`, info);
      if (data?.SuccessResponse?.success) {
        dispatch(isSuccess());
        enqueueSnackbar("Hospital updated successfully", { variant: "success" });
      } else {
        throw new Error(data?.ErrorResponse?.message || "Failed to update");
      }
    } catch (error) {
      dispatch(isHospitalFail(error.message));
    }
  };

export const deleteAdminHospital = (id, enqueueSnackbar) => async (dispatch) => {
    dispatch(isRequest());
    try {
      const token = localStorage.getItem("userToken");
  
      if (!token) {
        dispatch(isHospitalFail("Please login to continue"));
        return;
      }
      const { data } = await axios.get(`/api/v1/hospitals/delete/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (data?.SuccessResponse?.success) {
        enqueueSnackbar("Hospital deleted successfully", { variant: "success" });
        dispatch(isSuccess());
      } else {
        const errorMessage =
          data?.ErrorResponse?.message || "Internal server Error";
          dispatch(isHospitalFail(errorMessage));
      }
    } catch (error) {
      const errorMessage = error?.ErrorResponse?.message || error.message;
      await dispatch(isHospitalFail(errorMessage));
      enqueueSnackbar(errorMessage, { variant: "error" });
    }
  };

export const verifyeAdminHospital = (id, enqueueSnackbar) => async (dispatch) => {
    dispatch(isRequest());
    try {
      const token = localStorage.getItem("userToken");
  
      if (!token) {
        dispatch(isHospitalFail("Please login to continue"));
        return;
      }
      const { data } = await axios.get(`/api/v1/hospitals/verify/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (data?.SuccessResponse?.success) {
        enqueueSnackbar("successfully completed the request", { variant: "success" });
        dispatch(isSuccess());
      } else {
        const errorMessage =
          data?.ErrorResponse?.message || "Internal server Error";
          dispatch(isHospitalFail(errorMessage));
      }
    } catch (error) {
      const errorMessage = error?.ErrorResponse?.message || error.message;
      await dispatch(isHospitalFail(errorMessage));
      enqueueSnackbar(errorMessage, { variant: "error" });
    }
  };

  export const deleteAdminHospitalReview = (id,enqueueSnackbar) => async (dispatch) => {
  dispatch(isRequest());
  try {
    const token = localStorage.getItem("userToken");

    if (!token) {
      dispatch(isUserFail("Please login to continue"));
      return;
    }
    const { data } = await axios.get(`/api/v1/hospital-reviews/delete/${id}`,{
      headers: {
        Authorization: `Bearer ${token}`
      }
    });
    

    if (data?.SuccessResponse?.success) {
      enqueueSnackbar("successfully completed the request", { variant: "success" });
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

export const  updateAdminDoctorReview = (info, id,navigate) => async (dispatch) => {
  dispatch(isRequest());
  try {
    const token = localStorage.getItem("userToken");

    if (!token) {
      dispatch(isUserFail("Please login to continue"));
      return;
    }
    const { data } = await axios.post(`/api/v1/hospital-reviews/update-review/${id}`,info,{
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
    dispatch(isHospitalFail(error.message));
  }
};