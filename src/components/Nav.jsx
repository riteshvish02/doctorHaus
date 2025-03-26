import React, { useEffect, useRef, useState } from 'react';
import { Menu, X, Search, User, Heart, Building2, LogOut, UserCircle, Edit, Star, Stethoscope, Building } from 'lucide-react';
import gsap from 'gsap';
import { useDispatch, useSelector } from 'react-redux';
import { userLogout, fetchUserProfile } from '../store/actions/useraction';
import { Link } from 'react-router-dom';

const Nav = () => {
  const { isAuthenticated, user } = useSelector((state) => state.User);
  const [isOpen, setIsOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchError, setSearchError] = useState('');
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const menuRef = useRef(null);
  const profileRef = useRef(null);
  const searchRef = useRef(null);
  const dispatch = useDispatch();

  useEffect(() => {
    if (menuRef.current) {
      if (isOpen) {
        gsap.fromTo(
          menuRef.current,
          { opacity: 0, x: -100 },
          { opacity: 1, x: 0, duration: 0.5, ease: 'power2.out' }
        );
      } else {
        gsap.to(menuRef.current, {
          opacity: 0,
          x: -100,
          duration: 0.3,
          ease: 'power2.in',
        });
      }
    }
  }, [isOpen]);

  useEffect(() => {
    if (profileRef.current) {
      if (isProfileOpen) {
        gsap.fromTo(
          profileRef.current,
          { opacity: 0, y: -20 },
          { opacity: 1, y: 0, duration: 0.3, ease: 'power2.out' }
        );
      } else {
        gsap.to(profileRef.current, {
          opacity: 0,
          y: -20,
          duration: 0.2,
          ease: 'power2.in',
        });
      }
    }
  }, [isProfileOpen]);

  useEffect(() => {
    if (searchRef.current && isSearchFocused) {
      gsap.fromTo(
        searchRef.current,
        { width: '100%' },
        { width: '120%', duration: 0.3, ease: 'power2.out' }
      );
    } else if (searchRef.current) {
      gsap.to(searchRef.current, {
        width: '100%',
        duration: 0.3,
        ease: 'power2.in',
      });
    }
  }, [isSearchFocused]);

  const handleLogout = () => {
    dispatch(userLogout());
    setIsProfileOpen(false);
  };

  useEffect(() => {
    const token = localStorage.getItem('userToken');
    if (token && !user) {
      dispatch(fetchUserProfile());
    }
  }, [dispatch, user]);

  const validateSearch = (query) => {
    if (query.trim().length < 2) {
      return 'Search query must be at least 2 characters long';
    }
    if (query.trim().length > 50) {
      return 'Search query cannot exceed 50 characters';
    }
    return '';
  };

  const handleSearchChange = (e) => {
    const query = e.target.value;
    setSearchQuery(query);
    setSearchError(validateSearch(query));
  };

  const handleSearch = (e) => {
    e.preventDefault();
    const error = validateSearch(searchQuery);
    if (error) {
      setSearchError(error);
      return;
    }
    // Implement search functionality
    console.log('Searching for:', searchQuery);
    setSearchError('');
  };

  const handleSearchFocus = () => {
    setIsSearchFocused(true);
    setSearchError('');
  };

  const handleSearchBlur = () => {
    setIsSearchFocused(false);
  };
   useEffect(() => {
      const token = localStorage.getItem('userToken');
      if (token && !user) {  
        dispatch(fetchUserProfile());
      }
    }, [dispatch]);
  return (
    <div className="md:p-3 w-full h-fit z-50 fixed">
      <nav className="bg-gray-600/40 md:border md:border-gray-400 backdrop-blur-lg w-full md:rounded-3xl shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-24">
            {/* Logo */}
            <div className="flex items-center space-x-8">
              <div className="flex items-center">
                <div className="ml-3">
                  <span className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-blue-500 text-transparent bg-clip-text">
                    DoctorHaus
                  </span>
                  <span className="hidden md:block text-xs text-gray-50 -mt-1">
                    나에게 맞는 의사 찾기
                  </span>
                </div>
              </div>
            </div>

            {/* Search Bar */}
            <div className="hidden md:block flex-1 max-w-lg mx-8 relative">
              <form onSubmit={handleSearch} className="relative">
                <div
                  ref={searchRef}
                  className="relative transition-all duration-300 ease-in-out"
                >
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={handleSearchChange}
                    onFocus={handleSearchFocus}
                    onBlur={handleSearchBlur}
                    placeholder="Search for doctors, specialties, or hospitals..."
                    className={`w-full px-12 py-3 rounded-full bg-white/10 border ${
                      searchError ? 'border-red-400' : isSearchFocused ? 'border-blue-400' : 'border-gray-300/30'
                    } text-white placeholder-gray-300 focus:outline-none focus:ring-2 ${
                      searchError ? 'focus:ring-red-400' : 'focus:ring-blue-500'
                    } transition-all duration-300`}
                  />
                  <div className="absolute left-4 top-1/2 transform -translate-y-1/2">
                    <Search className={`h-5 w-5 ${searchError ? 'text-red-400' : isSearchFocused ? 'text-blue-400' : 'text-gray-300'}`} />
                  </div>
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-300 hover:text-white"
                    >
                      <X className="h-5 w-5" />
                    </button>
                  )}
                </div>
                {searchError && (
                  <div className="absolute -bottom-6 left-0 text-sm text-red-400">
                    {searchError}
                  </div>
                )}
              </form>
            </div>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center space-x-4">
              {isAuthenticated ? (
                <div className="relative">
                  <button
                    onClick={() => setIsProfileOpen(!isProfileOpen)}
                    className="flex items-center cursor-pointer text-white hover:text-gray-200 transition-colors"
                  >
                    <User className="h-7 w-7" />
                  </button>

                  {/* Profile Dropdown */}
                  {isProfileOpen && (
                    <div
                      ref={profileRef}
                      className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-lg py-2"
                    >
                      <Link
                        to="/profile"
                        className="flex items-center px-4 py-2 text-gray-700 hover:bg-gray-50 transition-colors"
                      >
                        <UserCircle className="h-5 w-5 mr-2" />
                        Profile
                      </Link>
                      <Link
                        to="/edit-profile"
                        className="flex items-center px-4 py-2 text-gray-700 hover:bg-gray-50 transition-colors"
                      >
                        <Edit className="h-5 w-5 mr-2" />
                        Edit Profile
                      </Link>
                      <Link
                        to="/my-ratings"
                        className="flex items-center px-4 py-2 text-gray-700 hover:bg-gray-50 transition-colors"
                      >
                        <Star className="h-5 w-5 mr-2" />
                        My Ratings
                      </Link>
                      <Link
                        to="/add/doctor"
                        className="flex items-center px-4 py-2 text-gray-700 hover:bg-gray-50 transition-colors"
                      >
                        <Stethoscope className="h-5 w-5 mr-2" />
                        Add a Doctor
                      </Link>
                      <Link
                        to="/add/hospital"
                        className="flex items-center px-4 py-2 text-gray-700 hover:bg-gray-50 transition-colors"
                      >
                        <Building className="h-5 w-5 mr-2" />
                        Add a Hospital
                      </Link>
                      <Link
                        to="/saved-doctors"
                        className="flex items-center px-4 py-2 text-gray-700 hover:bg-gray-50 transition-colors"
                      >
                        <Heart className="h-5 w-5 mr-2" />
                        Saved Doctors
                      </Link>
                      <button
                        onClick={handleLogout}
                        className="flex items-center w-full text-left px-4 py-2 text-gray-700 hover:bg-gray-50 transition-colors"
                      >
                        <LogOut className="h-5 w-5 mr-2" />
                        Logout
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex items-center space-x-4">
                  <Link
                    to="/register"
                    className="text-gray-50 cursor-pointer hover:text-gray-200 px-4 py-3 rounded-lg transition-colors"
                  >
                    회원가입
                  </Link>
                  <Link
                    to="/login"
                    className="bg-gradient-to-r from-blue-500 to-indigo-500 text-gray-50 px-6 py-3 cursor-pointer rounded-lg hover:opacity-90 transition-opacity"
                  >
                    로그인
                  </Link>
                </div>
              )}
            </div>

            {/* Mobile menu button */}
            <div className="md:hidden flex items-center">
              <button
                onClick={() => setIsOpen(!isOpen)}
                className="text-white hover:text-gray-200 focus:outline-none transition-colors p-2"
              >
                {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </button>
            </div>
          </div>

          {/* Mobile Search Bar */}
          <div className="md:hidden pb-4">
            <form onSubmit={handleSearch} className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={handleSearchChange}
                onFocus={handleSearchFocus}
                onBlur={handleSearchBlur}
                placeholder="의사 또는 병원 검색..."
                className={`w-full px-12 py-3 rounded-full bg-white/10 border ${
                  searchError ? 'border-red-400' : isSearchFocused ? 'border-blue-400' : 'border-gray-300/30'
                } text-white placeholder-gray-300 focus:outline-none focus:ring-2 ${
                  searchError ? 'focus:ring-red-400' : 'focus:ring-blue-500'
                } transition-all duration-300`}
              />
              <div className="absolute left-4 top-1/2 transform -translate-y-1/2">
                <Search className={`h-5 w-5 ${searchError ? 'text-red-400' : isSearchFocused ? 'text-blue-400' : 'text-gray-300'}`} />
              </div>
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-300 hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              )}
              {searchError && (
                <div className="absolute -bottom-6 left-0 text-sm text-red-400">
                  {searchError}
                </div>
              )}
            </form>
          </div>
        </div>

        {/* Mobile menu */}
        {isOpen && (
          <div 
            ref={menuRef} 
            className="md:hidden bg-gray-600/40 backdrop-blur-lg border-t border-gray-500/30"
          >
            <div className="px-4 py-3 space-y-2">
              {isAuthenticated ? (
                <>
                  <Link
                    to="/profile"
                    className="flex items-center px-4 py-3 text-white hover:bg-white/10 rounded-lg transition-colors"
                  >
                    <UserCircle className="h-5 w-5 mr-3" />
                    프로필
                  </Link>
                  <Link
                    to="/edit-profile"
                    className="flex items-center px-4 py-3 text-white hover:bg-white/10 rounded-lg transition-colors"
                  >
                    <Edit className="h-5 w-5 mr-3" />
                    프로필 수정
                  </Link>
                  <Link
                    to="/my-ratings"
                    className="flex items-center px-4 py-3 text-white hover:bg-white/10 rounded-lg transition-colors"
                  >
                    <Star className="h-5 w-5 mr-3" />
                    내 평가
                  </Link>
                  <Link
                    to="/add/doctor"
                    className="flex items-center px-4 py-3 text-white hover:bg-white/10 rounded-lg transition-colors"
                  >
                    <Stethoscope className="h-5 w-5 mr-3" />
                    의사 추가
                  </Link>
                  <Link
                    to="/add/hospital"
                    className="flex items-center px-4 py-3 text-white hover:bg-white/10 rounded-lg transition-colors"
                  >
                    <Building className="h-5 w-5 mr-3" />
                    병원 추가
                  </Link>
                  <Link
                    to="/saved-doctors"
                    className="flex items-center px-4 py-3 text-white hover:bg-white/10 rounded-lg transition-colors"
                  >
                    <Heart className="h-5 w-5 mr-3" />
                    저장된 의사
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="flex items-center w-full px-4 py-3 text-white hover:bg-white/10 rounded-lg transition-colors"
                  >
                    <LogOut className="h-5 w-5 mr-3" />
                    로그아웃
                  </button>
                </>
              ) : (
                <div className="flex flex-col space-y-2 px-4 py-2">
                  <Link
                    to="/register"
                    className="w-full text-center text-white hover:bg-white/10 px-4 py-3 rounded-lg transition-colors"
                  >
                    회원가입
                  </Link>
                  <Link
                    to="/login"
                    className="w-full text-center bg-gradient-to-r from-blue-500 to-indigo-500 text-white px-4 py-3 rounded-lg hover:opacity-90 transition-opacity"
                  >
                    로그인
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </nav>
    </div>
  );
};

export default Nav;