import React, { useEffect, useState } from 'react';
import { z } from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { userRegister, clearUserError, googleLogin, kakaoLogin } from '../store/actions/useraction';
import { useSnackbar } from 'notistack';
import { GoogleLogin } from '@react-oauth/google';

// Zod schema for validation
const signUpSchema = z.object({
  username: z.string().min(2, 'Username must be at least 3 characters').max(20, 'Username must be at most 20 characters'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(5, 'Password must be at least 5 characters'),
});

const Signup = () => { 
  const userdets = useSelector((state) => state.User);
  const { enqueueSnackbar } = useSnackbar(); 
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
  });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  // Initialize Kakao SDK
  useEffect(() => {
    // Initialize Kakao SDK
    if (window.Kakao && !window.Kakao.isInitialized()) {
      window.Kakao.init('0bf3d7cec00dc8405572eb59668dfa58');
    }
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Validate form data using Zod
    try {
      signUpSchema.parse(formData);
      console.log('Form data submitted:', formData);
      setIsLoading(true);
      dispatch(userRegister(formData, navigate, enqueueSnackbar))
        .finally(() => setIsLoading(false));
    } catch (err) {
      setError(err.errors[0].message);
    }
  };

  // Handle Google login success
  const handleGoogleLoginSuccess = (credentialResponse) => {
    console.log('Google login successful:', credentialResponse);
    setIsLoading(true);
    dispatch(googleLogin(credentialResponse.credential, navigate, enqueueSnackbar))
      .finally(() => setIsLoading(false));
  };

  // Handle Google login error
  const handleGoogleLoginError = () => {
    enqueueSnackbar('Google Sign-In failed. Please try again.', { variant: 'error' });
  };

  // Handle Kakao login
  const handleKakaoLogin = () => {
    if (!window.Kakao) {
      enqueueSnackbar('Kakao SDK not loaded. Please try again later.', { variant: 'error' });
      return;
    }

    setIsLoading(true);
    window.Kakao.Auth.login({
      success: (authObj) => {
        console.log('Kakao login successful:', authObj);
        
        // Get user info
        window.Kakao.API.request({
          url: '/v2/user/me',
          success: (res) => {
            console.log('Kakao user info:', res);
            const kakaoUserData = {
              accessToken: authObj.access_token,
              userId: res.id,
              name: res.properties?.nickname || '',
            };
            
            dispatch(kakaoLogin(kakaoUserData, navigate, enqueueSnackbar))
              .finally(() => setIsLoading(false));
          },
          fail: (error) => {
            console.error('Failed to get Kakao user info:', error);
            enqueueSnackbar('Failed to get user information from Kakao', { variant: 'error' });
            setIsLoading(false);
          }
        });
      },
      fail: (error) => {
        console.error('Kakao login failed:', error);
        enqueueSnackbar('Kakao Sign-In failed. Please try again.', { variant: 'error' });
        setIsLoading(false);
      },
      scope: 'profile_nickname', // Optional, specify required permissions
    });
  };

  useEffect(() => {
    if(userdets.error){
      enqueueSnackbar(userdets.error, { variant: 'error' });
      dispatch(clearUserError());
      setIsLoading(false);
    }
    
    // Set loading state based on the loading state from redux store
    if (userdets.loading !== undefined) {
      setIsLoading(userdets.loading);
    }
  }, [userdets.error, userdets.loading, enqueueSnackbar, dispatch]);

  return (
    <div className="min-h-screen bg-white font-montserrat flex flex-col items-center justify-center">
      <div className="absolute inset-0 z-0">
        <img
          src="./banner.jpg"
          alt="Background"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black/40" />
      </div>
      
      <div className='z-50'>
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white">DoctorHaus</h1>
          <p className="text-gray-50 mt-2">Find trusted doctors and hospitals</p>
        </div>

        {/* Signup Form */}
        <div className="bg-[#F9FAFB] p-8 rounded-lg shadow-md w-full max-w-md">
          <h2 className="text-2xl text-indigo-500 font-bold mb-6 text-center">Sign Up</h2>
          {error && <p className="text-red-500 text-sm mb-4 text-center">{error}</p>}
          <form onSubmit={handleSubmit} className="space-y-4">
            <input
              type="text"
              name="username"
              placeholder="Username"
              value={formData.username}
              onChange={handleChange}
              className="w-full px-4 py-2 border-gray-300 text-gray-600 border-1 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-300"
              disabled={isLoading}
            />
            <input
              type="email"
              name="email"
              placeholder="Email"
              value={formData.email}
              onChange={handleChange}
              className="w-full px-4 py-2 border-gray-300 text-gray-600 border-1 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-300"
              disabled={isLoading}
            />
            <input
              type="password"
              name="password"
              placeholder="Password"
              value={formData.password}
              onChange={handleChange}
              className="w-full px-4 py-2 border-gray-300 text-gray-600 border-1 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-300"
              disabled={isLoading}
            />
            <button
              type="submit"
              disabled={isLoading}
              className={`w-full bg-gradient-to-r from-blue-500 to-indigo-500 text-white py-2 rounded-lg transition duration-200 ${
                isLoading ? 'opacity-70 cursor-not-allowed' : 'hover:bg-blue-700'
              }`}
            >
              {isLoading ? 'Signing up...' : 'Sign Up'}
            </button>
          </form>

          {/* Social Login Buttons */}
          <div className="mt-6 flex flex-col justify-center items-center space-y-4">
            <div className="flex w-full items-center">
              <div className="flex-grow border-t border-gray-300"></div>
              <span className="px-4 text-sm text-gray-500">OR</span>
              <div className="flex-grow border-t border-gray-300"></div>
            </div>
            
            <div className="w-full flex justify-center">
              {!isLoading ? (
                <GoogleLogin
                  onSuccess={handleGoogleLoginSuccess}
                  onError={handleGoogleLoginError}
                  size="large"
                  width="100%"
                  text="signin_with"
                  shape="rectangular"
                  disabled={isLoading}
                />
              ) : (
                <button
                  disabled
                  className="w-full bg-gray-300 text-gray-700 py-2 rounded-lg opacity-70 cursor-not-allowed"
                >
                  Signing up with Google...
                </button>
              )}
            </div>
            
            <button
              onClick={handleKakaoLogin}
              disabled={isLoading}
              className={`w-full bg-yellow-400 cursor-pointer text-black font-medium py-2 rounded-lg transition duration-200 flex items-center justify-center ${
                isLoading ? 'opacity-70 cursor-not-allowed' : 'hover:bg-yellow-500'
              }`}
            >
              {isLoading ? (
                'Signing up with Kakao...'
              ) : (
                <>
                  <img 
                    src="https://developers.kakao.com/assets/img/about/logos/kakaolink/kakaolink_btn_small.png" 
                    alt="Kakao Logo" 
                    className="w-5 h-5 mr-2"
                  />
                  Sign up with Kakao
                </>
              )}
            </button>
          </div>

          {/* Footer */}
          <div className="mt-6 text-center">
            <p className="text-gray-600">
              Already have an account?{' '}
              <Link to="/login" className={`text-blue-600 ${isLoading ? 'pointer-events-none opacity-70' : 'hover:underline'}`}>
                Log in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Signup;