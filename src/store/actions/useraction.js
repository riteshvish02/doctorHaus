import axios from "../../utils/Axios";
import { 
  isLoginRequest, isLoginSuccess, isLoginFail, 
  isRequest, isRegisterSuccess, isRegisterFail, 
  isUserSuccess,
  logoutUser 
} from "../reducers/usersReducer";

export const userLogin = (info) => async (dispatch) => {
  dispatch(isLoginRequest());
  try {
    const { data } = await axios.post("/api/v1/user/login", info);
    dispatch(isUserSuccess(data.user));
  } catch (error) {
    dispatch(isLoginFail(error.response?.data?.message || "Login failed"));
  }
};

export const userRegister = (info,navigate) => async (dispatch) => {
  dispatch(isRequest());
  try {
    const { data } = await axios.post("/api/v1/user/register", info);

    if (data?.SuccessResponse?.success) {
      console.log(data, "Registration Success ✅");
      const token = data?.SuccessResponse?.data?.token?.accessToken;
      localStorage.setItem('userToken', token);

      dispatch(isRegisterSuccess(data.SuccessResponse.data.user));
      navigate('/'); 
    } else {
      console.log(data, "Backend Error ❌");
      const errorMessage = data?.ErrorResponse?.message || "Registration failed";
      dispatch(isRegisterFail(errorMessage));
      navigate('/register');
    }
  } catch (error) {
    console.log(error, "Full AxiosError ❌");
    const errorMessage = error.response?.data?.ErrorResponse?.message || error.message || "Registration failed";
    dispatch(isRegisterFail(errorMessage));
  }
};

export const fetchUserProfile = () => async (dispatch) => {
  dispatch(isLoginRequest());
  try {
    const token = localStorage.getItem('userToken');
    const { data } = await axios.get("/api/v1/user/getuser", {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });
    dispatch(isUserSuccess(data.SuccessResponse.data));
  } catch (error) {
    dispatch(isLoginFail(error.response?.data?.message || "Failed to fetch user"));
  }
};

export const userLogout = () => (dispatch) => {
  localStorage.removeItem('userToken');
  dispatch(logoutUser());
};
