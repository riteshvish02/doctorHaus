import axios from "../../utils/Axios";

import { 
  isLoginRequest, isUserFail, 
  isRequest, 
  isUserSuccess,
  logoutUser 
} from "../reducers/usersReducer";

export const userLogin = (info,navigate,enqueueSnackbar) => async (dispatch) => {
  dispatch(isLoginRequest());
  try {
    const { data } = await axios.post("/api/v1/user/login", info);
    console.log(data);
    if (data?.SuccessResponse?.success) {

      const token = data?.SuccessResponse?.data?.accessToken;
      
      localStorage.setItem('userToken', token);
      dispatch(isUserSuccess(data.SuccessResponse.data.user));
      enqueueSnackbar("LoggedIn successfully", { variant: 'success' });
      navigate('/'); 
    } else {
      const errorMessage = data?.ErrorResponse?.message || "Login failed";
      dispatch(isUserFail(errorMessage));
      navigate('/login');
    }
  } catch (error) {
    const errorMessage = error?.ErrorResponse?.message || error.message || "Login failed";
    dispatch(isUserFail(errorMessage));
  }
};

export const userRegister = (info,navigate,enqueueSnackbar) => async (dispatch) => {
  dispatch(isRequest());
  try {
    const { data } = await axios.post("/api/v1/user/register", info);

    if (data?.SuccessResponse?.success) {
      const token = data?.SuccessResponse?.data?.accessToken;
      localStorage.setItem('userToken', token);
      dispatch(isUserSuccess(data.SuccessResponse.data.user));
      enqueueSnackbar("SignedUp successfully", { variant: 'success' });
      navigate('/'); 
    } else {
      const errorMessage = data?.ErrorResponse?.message || "Registration failed";
      dispatch(isUserFail(errorMessage));
      navigate('/register');
    }
  } catch (error) {
    const errorMessage = error?.ErrorResponse?.message || error.message || "Registration failed";
    dispatch(isUserFail(errorMessage));
  }
};

export const fetchUserProfile = () => async (dispatch) => {
  console.log("fetch chla");
  
  dispatch(isLoginRequest());
  try {
    const token = localStorage.getItem('userToken');
    console.log(token,"tkn in fetch");
    
    if (!token) {
      dispatch(isUserFail("Please login to continue"));
      return;
    }
    const { data } = await axios.get("/api/v1/user/user", {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });
    if (data?.SuccessResponse?.success) {
      dispatch(isUserSuccess(data.SuccessResponse.data.userData));
    } else {
      const errorMessage = data?.ErrorResponse?.message || "Internal server Error";
      dispatch(isUserFail(errorMessage));
    }
  } catch (error) {
    const errorMessage = error?.ErrorResponse?.message || error.message ;
    dispatch(isUserFail(errorMessage));
  }
};

export const userLogout = () => (dispatch) => {
  localStorage.removeItem('userToken');
  dispatch(logoutUser());
};
