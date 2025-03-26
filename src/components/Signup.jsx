import React, { useEffect, useState } from 'react';
import { z } from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {userRegister,clearError} from '../store/actions/useraction'
import { useSnackbar } from 'notistack';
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
  const navigate = useNavigate();
  const dispatch = useDispatch()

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
      dispatch(userRegister(formData, navigate, enqueueSnackbar));

    } catch (err) {
      setError(err.errors[0].message);
    }
  };

  // Dummy functions for Google and Kakao login
  const handleDummyGoogleLogin = () => {
    alert('Google login button clicked (dummy functionality)');
  };

  const handleDummyKakaoLogin = () => {
    alert('Kakao login button clicked (dummy functionality)');
  };
  useEffect(() => {
    if(userdets.error){
      enqueueSnackbar(userdets.error, { variant: 'error' });
      dispatch(clearError())
    }
  },[userdets.error])
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center">
        <div className="absolute inset-0 z-0">
                            <img
                                src="./banner.jpg"
                                alt="Background"
                                className="w-full h-full object-cover"
                            />
                            <div className="absolute inset-0 bg-gradient-to-r from-indigo-600/90 to-blue-600/90 mix-blend-multiply" />
                        </div>
      {/* Header */}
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
          />
          <input
            type="email"
            name="email"
            placeholder="Email"
            value={formData.email}
            onChange={handleChange}
            className="w-full px-4 py-2 border-gray-300 text-gray-600 border-1 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-300"
          />
          <input
            type="password"
            name="password"
            placeholder="Password"
            value={formData.password}
            onChange={handleChange}
            className="w-full px-4 py-2 border-gray-300 text-gray-600 border-1 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-300"
          />
          <button
            type="submit"
            className="w-full bg-gradient-to-r from-blue-500 to-indigo-500 text-white py-2 rounded-lg hover:bg-blue-700 transition duration-200"
          >
            Sign Up
          </button>
        </form>

        {/* Social Login Buttons */}
        <div className="mt-6 flex justify-center gap-2 ">
          <button
            onClick={handleDummyGoogleLogin}
            className="w-[45%] px-4 py-2 border cursor-pointer rounded-md hover:bg-gray-100 focus:outline-none"
          >
            Sign in with Google
          </button>
          <button
            onClick={handleDummyKakaoLogin}
            className="w-[45%]  bg-yellow-400 cursor-pointer text-white py-2 rounded-lg hover:bg-yellow-500 transition duration-200"
          >
            Sign in with Kakao
          </button>
        </div>

        {/* Footer */}
        <div className="mt-6 text-center">
          <p className="text-gray-600">
            Already have an account?{' '}
            <Link to="/login" className="text-blue-600 hover:underline">Log in</Link>
          </p>
        </div>
      </div>
     </div>
    </div>
  );
};

export default Signup;