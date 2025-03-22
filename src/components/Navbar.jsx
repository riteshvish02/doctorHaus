import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Menu,
  X,
  User,
  LogOut,
  UserCircle,
  Edit,
  Star,
  Stethoscope,
  Building,
  Heart,
} from 'lucide-react';
import { gsap } from 'gsap';
import { useDispatch, useSelector } from 'react-redux';
import {userLogout,fetchUserProfile} from '../store/actions/useraction'

const Navbar = () => {
  const {isAuthenticated,user} = useSelector((state) => state.User);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const userMenuRef = useRef(null);
  const dispatch = useDispatch();
  // GSAP animation for user menu
  useEffect(() => {
    if (isUserMenuOpen) {
      gsap.from(userMenuRef.current, {
        opacity: 0,
        y: -20,
        duration: 0.3,
        ease: 'power3.out',
      });
    }
  }, [isUserMenuOpen]);

  // Handle logout
  const handleLogout = () => {
    dispatch(userLogout());
    setIsUserMenuOpen(false);
  };
  useEffect(() => {
    const token = localStorage.getItem('userToken');
    if (token && !user) {  
      dispatch(fetchUserProfile());
    }
  }, [dispatch]);

  return (
    <div className="p-3 w-full h-fit z-50 fixed">
      <nav className="bg-gray-600/40 border border-gray-400 backdrop-blur-lg w-full rounded-3xl shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-24">
            <div className="flex items-center space-x-8">
              <div className="flex items-center">
                <div className="ml-3">
                  <span className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-blue-500 text-white bg-clip-text">
                    DoctorHaus
                  </span>
                  <span className="hidden md:block text-xs text-gray-50 -mt-1">
                    나에게 맞는 의사 찾기
                  </span>
                </div>
              </div>
            </div>

            {/* Desktop Menu */}
            <div className="hidden md:flex items-center space-x-4">
              {!isAuthenticated ? (
                <>
                  <Link
                    to="/register"
                    className="text-gray-50 cursor-pointer hover:text-gray-900 px-4 py-3 rounded-lg transition-colors"
                  >
                    회원가입
                  </Link>
                  <Link
                    to="/login"
                    className=" bg-gradient-to-r from-blue-500 to-indigo-500 text-gray-50 px-6 py-3 cursor-pointer rounded-lg hover:opacity-90 transition-opacity"
                  >
                    로그인
                  </Link>
                </>
              ) : (
                <div className="relative">
                  <button
                    onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                    className="text-gray-50 hover:text-gray-900 transition-colors"
                  >
                    <User className="h-8 w-8 cursor-pointer" />
                  </button>

                  {/* User Dropdown Menu */}
                  {isUserMenuOpen && (
                    <div
                      ref={userMenuRef}
                      className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-lg py-2"
                    >
                      <Link
                        to="/profile"
                        className="flex items-center px-4 py-2 cursor-pointer text-gray-700 hover:bg-gray-100"
                      >
                        <UserCircle className="h-5 w-5 mr-2" />
                        Profile
                      </Link>
                      <Link
                        to="/edit-profile"
                        className="flex items-center px-4 py-2 cursor-pointer text-gray-700 hover:bg-gray-100"
                      >
                        <Edit className="h-5 w-5 mr-2" />
                        Edit Profile
                      </Link>
                      <Link
                        to="/my-ratings"
                        className="flex items-center px-4 py-2 cursor-pointer text-gray-700 hover:bg-gray-100"
                      >
                        <Star className="h-5 w-5 mr-2" />
                        My Ratings
                      </Link>
                      <Link
                        to="/add/doctor"
                        className="flex items-center px-4 py-2 cursor-pointer text-gray-700 hover:bg-gray-100"
                      >
                        <Stethoscope className="h-5 w-5 mr-2" />
                        Add a Doctor
                      </Link>
                      <Link
                        to="/add/hospital"
                        className="flex items-center px-4 py-2 cursor-pointer text-gray-700 hover:bg-gray-100"
                      >
                        <Building className="h-5 w-5 mr-2" />
                        Add a Hospital
                      </Link>
                      <Link
                        to="/saved-doctors"
                        className="flex items-center px-4 py-2 cursor-pointer text-gray-700 hover:bg-gray-100"
                      >
                        <Heart className="h-5 w-5 mr-2" />
                        Saved Doctors
                      </Link>
                      <button
                        onClick={handleLogout}
                        className="flex items-center w-full text-left px-4 py-2 text-gray-700 hover:bg-gray-100"
                      >
                        <LogOut className="h-5 w-5 mr-2" />
                        Logout
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Mobile Menu Button */}
            <div className="md:hidden flex items-center">
              <button
                onClick={() => setIsMobileMenuOpen(true)}
                className="text-gray-50"
              >
                <Menu className="h-6 w-6" />
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="fixed inset-0 bg-black bg-opacity-50 z-50">
            <div className="fixed inset-y-0 right-0 w-64 bg-white shadow-lg p-6">
              <div className="flex justify-between items-center mb-8">
                <span className="text-xl font-bold text-gray-900">메뉴</span>
                <button
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="text-gray-50"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>
              <div className="flex flex-col space-y-4">
                {!isAuthenticated ? (
                  <>
                    <Link
                      to="/register"
                      className="flex items-center text-gray-600 cursor-pointer hover:text-gray-900 py-2 text-left"
                    >
                      <User className="h-5 w-5 mr-2" />
                      회원가입
                    </Link>
                    <Link
                      to="/login"
                      className="flex items-center bg-gradient-to-r from-indigo-600 to-blue-500 text-white px-6 py-2 rounded-lg hover:opacity-90 transition-opacity"
                    >
                      <LogOut className="h-5 w-5 mr-2" />
                      로그인
                    </Link>
                  </>
                ) : (
                  <>
                    <Link
                      to="/profile"
                      className="flex items-center text-gray-600 cursor-pointer hover:text-gray-900 py-2 text-left"
                    >
                      <UserCircle className="h-5 w-5 mr-2" />
                      Profile
                    </Link>
                    <Link
                      to="/edit-profile"
                      className="flex items-center text-gray-600 cursor-pointer hover:text-gray-900 py-2 text-left"
                    >
                      <Edit className="h-5 w-5 mr-2" />
                      Edit Profile
                    </Link>
                    <Link
                      to="/my-ratings"
                      className="flex items-center text-gray-600 cursor-pointer hover:text-gray-900 py-2 text-left"
                    >
                      <Star className="h-5 w-5 mr-2" />
                      My Ratings
                    </Link>
                    <Link
                      to="/add-doctor"
                      className="flex items-center text-gray-600 cursor-pointer hover:text-gray-900 py-2 text-left"
                    >
                      <Stethoscope className="h-5 w-5 mr-2" />
                      Add a Doctor
                    </Link>
                    <Link
                      to="/add-hospital"
                      className="flex items-center text-gray-600 cursor-pointer hover:text-gray-900 py-2 text-left"
                    >
                      <Building className="h-5 w-5 mr-2" />
                      Add a Hospital
                    </Link>
                    <Link
                      to="/saved-doctors"
                      className="flex items-center text-gray-600 cursor-pointer hover:text-gray-900 py-2 text-left"
                    >
                      <Heart className="h-5 w-5 mr-2" />
                      Saved Doctors
                    </Link>
                    <button
                      onClick={handleLogout}
                      className="flex items-center w-full text-left text-gray-600 hover:text-gray-900 py-2"
                    >
                      <LogOut className="h-5 w-5 mr-2" />
                      Logout
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </nav>
    </div>
  );
};

export default Navbar;