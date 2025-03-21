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

export const userRegister = (info) => async (dispatch) => {
  dispatch(isRequest());
  try {
    const { data } = await axios.post("/api/v1/user/register", info);
    localStorage.setItem('userToken', data.token);
    dispatch(isRegisterSuccess(data.user));
  } catch (error) {
    dispatch(isRegisterFail(error.response?.data?.message || "Registration failed"));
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
