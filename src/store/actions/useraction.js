import axios from "../../utils/Axios";

import {
  isLoginRequest,
  isUserFail,
  isRequest,
  isUserSuccess,
  logoutUser,
  clearUser,
  setUserMessage,
  isUsersSuccess,
  isSuccess
} from "../reducers/usersReducer";
export {
  clearUserError,
  clearUserMessage,
  clearUsers,
} from "../reducers/usersReducer";
import { fetchSingleDoctor } from "./doctoraction";
export const userLogin =
  (info, navigate, enqueueSnackbar) => async (dispatch) => {
    dispatch(isLoginRequest());
    try {
      const { data } = await axios.post("/api/v1/user/login", info);
      if (data?.SuccessResponse?.success) {
        const token = data?.SuccessResponse?.data?.accessToken;
        localStorage.setItem("userToken", token);
        dispatch(isUserSuccess(data.SuccessResponse.data.user));
        enqueueSnackbar("LoggedIn successfully", { variant: "success" });
        navigate("/");
      } else {
        const errorMessage = data?.ErrorResponse?.message || "Login failed";
        dispatch(isUserFail(errorMessage));
        navigate("/login");
      }
    } catch (error) {
      const errorMessage =
        error?.ErrorResponse?.message || error.message || "Login failed";
      dispatch(isUserFail(errorMessage));
    }
  };

export const userRegister =
  (info, navigate, enqueueSnackbar) => async (dispatch) => {
    dispatch(isRequest());
    try {
      const { data } = await axios.post("/api/v1/user/register", info);

      if (data?.SuccessResponse?.success) {
        const token = data?.SuccessResponse?.data?.accessToken;
        localStorage.setItem("userToken", token);
        dispatch(isUserSuccess(data.SuccessResponse.data.user));
        enqueueSnackbar("SignedUp successfully", { variant: "success" });
        navigate("/");
      } else {
        const errorMessage =
          data?.ErrorResponse?.message || "Registration failed";
        dispatch(isUserFail(errorMessage));
        navigate("/register");
      }
    } catch (error) {
      const errorMessage =
        error?.ErrorResponse?.message || error.message || "Registration failed";
      dispatch(isUserFail(errorMessage));
    }
  };

export const userUpdate =
  (info, id, navigate, enqueueSnackbar) => async (dispatch) => {
    dispatch(isRequest());
    try {
      const { data } = await axios.post(`/api/v1/user/update-user/${id}`, info);

      if (data?.SuccessResponse?.success) {
        const token = data?.SuccessResponse?.data?.accessToken;
        localStorage.setItem("userToken", token);
        dispatch(isUserSuccess(data.SuccessResponse.data.user));
        enqueueSnackbar("Updated successfully", { variant: "success" });
        dispatch(userLogout());
        navigate("/");
      } else {
        const errorMessage = data?.ErrorResponse?.message || "Updation failed";
        dispatch(isUserFail(errorMessage));
        navigate("/update");
      }
    } catch (error) {
      const errorMessage =
        error?.ErrorResponse?.message || error.message || "Updation failed";
      dispatch(isUserFail(errorMessage));
    }
  };

export const fetchUserProfile = () => async (dispatch) => {
  dispatch(isLoginRequest());
  try {
    const token = localStorage.getItem("userToken");

    if (!token) {
      dispatch(isUserFail("Please login to continue"));
      return;
    }
    const { data } = await axios.get("/api/v1/user/user", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    if (data?.SuccessResponse?.success) {
      dispatch(isUserSuccess(data.SuccessResponse.data));
    } else {
      const errorMessage =
        data?.ErrorResponse?.message || "Internal server Error";
      dispatch(isUserFail(errorMessage));
    }
  } catch (error) {
    const errorMessage = error?.ErrorResponse?.message || error.message;
    dispatch(isUserFail(errorMessage));
  }
};
export const googleLogin =
  (credential, navigate, enqueueSnackbar) => async (dispatch) => {
    dispatch(isLoginRequest());
    try {
      const { data } = await axios.post("/api/v1/user/google-login", {
        credential,
      });

      if (data?.SuccessResponse?.success) {
        const token = data?.SuccessResponse?.data?.accessToken;
        localStorage.setItem("userToken", token);
        dispatch(isUserSuccess(data.SuccessResponse.data.user));
        enqueueSnackbar("Google login successful", { variant: "success" });
        navigate("/");
      } else {
        const errorMessage =
          data?.ErrorResponse?.message || "Google login failed";
        dispatch(isUserFail(errorMessage));
      }
    } catch (error) {
      const errorMessage =
        error?.ErrorResponse?.message || error.message || "Google login failed";
      dispatch(isUserFail(errorMessage));
    }
  };

export const kakaoLogin =
  (kakaoData, navigate, enqueueSnackbar) => async (dispatch) => {
    dispatch(isLoginRequest());
    try {
      const { data } = await axios.post("/api/v1/user/kakao-login", kakaoData);

      if (data?.SuccessResponse?.success) {
        const token = data?.SuccessResponse?.data?.accessToken;
        localStorage.setItem("userToken", token);
        dispatch(isUserSuccess(data.SuccessResponse.data.user));
        enqueueSnackbar("Kakao login successful", { variant: "success" });
        navigate("/");
      } else {
        const errorMessage =
          data?.ErrorResponse?.message || "Kakao login failed";
        dispatch(isUserFail(errorMessage));
      }
    } catch (error) {
      const errorMessage =
        error?.ErrorResponse?.message || error.message || "Kakao login failed";
      dispatch(isUserFail(errorMessage));
    }
  };

export const deleteUserProfile = (id, enqueueSnackbar) => async (dispatch) => {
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
      dispatch(userLogout());
      dispatch(clearUser());
      enqueueSnackbar("user deleted successfully", { variant: "success" });
    } else {
      const errorMessage =
        data?.ErrorResponse?.message || "Internal server Error";
      dispatch(isUserFail(errorMessage));
    }
  } catch (error) {
    const errorMessage = error?.ErrorResponse?.message || error.message;
    await dispatch(isUserFail(errorMessage));
    enqueueSnackbar(errorMessage, { variant: "error" });
  }
};

export const savedDoctorProfile = (id) => async (dispatch) => {
  dispatch(isLoginRequest());
  try {
    const token = localStorage.getItem("userToken");

    if (!token) {
      dispatch(isUserFail("Please login to continue"));
      return;
    }
    const { data } = await axios.get(`/api/v1/user/user/${id}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (data?.SuccessResponse?.success) {
      dispatch(setUserMessage(data?.SuccessResponse?.message));
      dispatch(fetchUserProfile());
    } else {
      const errorMessage =
        data?.ErrorResponse?.message || "Internal server Error";
      dispatch(isUserFail(errorMessage));
    }
  } catch (error) {
    const errorMessage = error?.ErrorResponse?.message || error.message;
    dispatch(isUserFail(errorMessage));
  }
};

export const likeDoctorReview = (id) => async (dispatch) => {
  dispatch(isLoginRequest());
  try {
    const token = localStorage.getItem("userToken");

    if (!token) {
      dispatch(isUserFail("Please login to continue"));
      return;
    }
    const { data } = await axios.get(`/api/v1/doctor-reviews/like/${id}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (data?.SuccessResponse?.success) {
      dispatch(setUserMessage(data?.SuccessResponse?.message));
      dispatch(fetchUserProfile());
    } else {
      const errorMessage =
        data?.ErrorResponse?.message || "Internal server Error";
      dispatch(isUserFail(errorMessage));
    }
  } catch (error) {
    const errorMessage = error?.ErrorResponse?.message || error.message;
    dispatch(isUserFail(errorMessage));
  }
};

export const likeHospitalReview = (id) => async (dispatch) => {
  dispatch(isLoginRequest());
  try {
    const token = localStorage.getItem("userToken");

    if (!token) {
      dispatch(isUserFail("Please login to continue"));
      return;
    }
    const { data } = await axios.get(
      `/api/v1/hospital-reviews/like/hospital/${id}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    if (data?.SuccessResponse?.success) {
      dispatch(setUserMessage(data?.SuccessResponse?.message));
      dispatch(fetchUserProfile());
    } else {
      const errorMessage =
        data?.ErrorResponse?.message || "Internal server Error";
      dispatch(isUserFail(errorMessage));
    }
  } catch (error) {
    const errorMessage = error?.ErrorResponse?.message || error.message;
    dispatch(isUserFail(errorMessage));
  }
};
export const userLogout = () => (dispatch) => {
  localStorage.removeItem("userToken");
  dispatch(logoutUser());
};


//admin

export const searchUsers = (searchQuery, page) => async (dispatch) => {

  dispatch(isRequest());
  try {
    const token = localStorage.getItem("userToken");

    if (!token) {
      dispatch(isUserFail("Please login to continue"));
      return;
    }
    const { data } = await axios.get("/api/v1/user/getusers", {
      params: {
        ...searchQuery,
        page: page,
      },
      headers: {
        Authorization: `Bearer ${token}`, 
      },
    });
    
    if (data?.SuccessResponse?.success !== false) {
      console.log(data.SuccessResponse.data.users);
      
      dispatch(isUsersSuccess(data.SuccessResponse.data.users));
    } else {
      throw new Error(
        data?.ErrorResponse?.message || "Failed to fetch doctors"
      );
    }
  } catch (error) {
    dispatch(isUserFail(error.message));
  }
};

export const deleteAdminUserProfile = (id, enqueueSnackbar) => async (dispatch) => {
  dispatch(isRequest());
  try {
    const token = localStorage.getItem("userToken");

    if (!token) {
      dispatch(isUserFail("Please login to continue"));
      return;
    }
    const { data } = await axios.get(`/api/v1/user/admin-delete-user/${id}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    if (data?.SuccessResponse?.success) {
      enqueueSnackbar("user deleted successfully", { variant: "success" });
      dispatch(isSuccess());
    } else {
      const errorMessage =
        data?.ErrorResponse?.message || "Internal server Error";
        dispatch(isUserFail(errorMessage));
    }
  } catch (error) {
    const errorMessage = error?.ErrorResponse?.message || error.message;
    await dispatch(isUserFail(errorMessage));
    enqueueSnackbar(errorMessage, { variant: "error" });
  }
};
