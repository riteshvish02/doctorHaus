import React, { useEffect, useRef, useState } from "react";
import {
  Menu,
  X,
  Search,
  User,
  Heart,
  Building2,
  LogOut,
  UserCircle,
  Edit,
  Star,
  Stethoscope,
  Building,
  Home,
  ArrowLeft,
  MessageSquare,
  LayoutDashboard,
} from "lucide-react";
import gsap from "gsap";
import { useDispatch, useSelector } from "react-redux";
import { userLogout, fetchUserProfile } from "../store/actions/useraction";
import { Link, useLocation, useNavigate } from "react-router-dom";

const Nav = () => {
  const { isAuthenticated, user } = useSelector((state) => state.User);
  const [isOpen, setIsOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchError, setSearchError] = useState("");
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const menuRef = useRef(null);
  const profileRef = useRef(null);
  const searchRef = useRef(null);
  const dispatch = useDispatch();
  const location = useLocation();
  const navigate = useNavigate();
  // Check if we're on the root route
  const isRootRoute = location.pathname === "/";

  useEffect(() => {
    if (menuRef.current) {
      if (isOpen) {
        gsap.fromTo(
          menuRef.current,
          { opacity: 0, x: -100 },
          { opacity: 1, x: 0, duration: 0.5, ease: "power2.out" }
        );
      } else {
        gsap.to(menuRef.current, {
          opacity: 0,
          x: -100,
          duration: 0.3,
          ease: "power2.in",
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
          { opacity: 1, y: 0, duration: 0.3, ease: "power2.out" }
        );
      } else {
        gsap.to(profileRef.current, {
          opacity: 0,
          y: -20,
          duration: 0.2,
          ease: "power2.in",
        });
      }
    }
  }, [isProfileOpen]);

  useEffect(() => {
    if (searchRef.current && isSearchFocused) {
      gsap.fromTo(
        searchRef.current,
        { width: "100%" },
        { width: "120%", duration: 0.3, ease: "power2.out" }
      );
    } else if (searchRef.current) {
      gsap.to(searchRef.current, {
        width: "100%",
        duration: 0.3,
        ease: "power2.in",
      });
    }
  }, [isSearchFocused]);

  const handleLogout = () => {
    dispatch(userLogout());
    setIsProfileOpen(false);
  };

  const handleGoBack = () => {
    navigate(-1);
  };

  useEffect(() => {
    const token = localStorage.getItem("userToken");
    if (token && !user) {
      dispatch(fetchUserProfile());
    }
  }, [dispatch, user]);

  const validateSearch = (query) => {
    if (query.trim().length < 2) {
      return "Search query must be at least 2 characters long";
    }
    if (query.trim().length > 50) {
      return "Search query cannot exceed 50 characters";
    }
    return "";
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
    console.log("Searching for:", searchQuery);
    setSearchError("");
  };

  const handleSearchFocus = () => {
    setIsSearchFocused(true);
    setSearchError("");
  };

  const handleSearchBlur = () => {
    setIsSearchFocused(false);
  };

  useEffect(() => {
    const token = localStorage.getItem("userToken");
    if (token && !user) {
      dispatch(fetchUserProfile());
    }
  }, [dispatch]);

  return (
    <div className="w-full z-50 fixed bg-white">
      <nav className="bg-white h-full shadow-lg relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-18  ">
            {/* Logo */}
            <div className="flex items-center space-x-8 ">
              <div className="flex items-center ">
                <a href="/" className="ml-3">
                  <img
                    src="/Screenshot 2025-04-04 103416.png"
                    className="w-28  h-18 object-center object-cover border-gray-300 md:w-32 absolute left-0 top-0"
                  />
                </a>
              </div>
            </div>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center space-x-4">
              {/* Home Button */}
              <Link
                to="/"
                className="flex items-center cursor-pointer hover:text-gray-200 transition-colors"
              >
                <Home className="h-7 w-7 text-black/45" />
                <span className="ml-1 text-sm font-medium text-black/75">
                  홈
                </span>
              </Link>

              {/* Back Button - only show if not on root route */}
              {!isRootRoute && (
                <button
                  onClick={handleGoBack}
                  className="flex items-center cursor-pointer hover:text-gray-200 transition-colors"
                >
                  <ArrowLeft className="h-7 w-7 text-black/45" />
                  <span className="ml-1 text-sm font-medium text-black/75">
                    뒤로가기
                  </span>
                </button>
              )}

              {isAuthenticated ? (
                <div className="relative">
                  <button
                    onClick={() => setIsProfileOpen(!isProfileOpen)}
                    className="flex items-center cursor-pointer hover:text-gray-200 transition-colors"
                  >
                    <User className="h-7 w-7 text-black/45" />
                    <span className="ml-1 text-sm font-medium text-black/75">
                      계정
                    </span>
                  </button>

                  {/* Profile Dropdown */}
                  {isProfileOpen && (
                    <div
                      ref={profileRef}
                      className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-lg border-2 border-black/25 py-2"
                    >
                      <Link
                        to="/update/user"
                        className="flex items-center px-4 py-2 text-gray-700 hover:bg-gray-50 transition-colors"
                      >
                        <Edit className="h-5 w-5 mr-2" />
                        프로필 수정
                      </Link>
                      {user && user.role === "admin" && (
                        <Link
                          to="/admin/dashboard/user"
                          className="flex items-center px-4 py-2 text-gray-700 hover:bg-gray-50 transition-colors"
                        >
                          <LayoutDashboard className="h-5 w-5 mr-2" />
                          관리자 대시보드
                        </Link>
                      )}
                      <Link
                        to="/myratings"
                        className="flex items-center px-4 py-2 text-gray-700 hover:bg-gray-50 transition-colors"
                      >
                        <Star className="h-5 w-5 mr-2" />내 평가
                      </Link>
                      <Link
                        to="/add/doctor"
                        className="flex items-center px-4 py-2 text-gray-700 hover:bg-gray-50 transition-colors"
                      >
                        <Stethoscope className="h-5 w-5 mr-2" />
                        의사 추가
                      </Link>
                      <Link
                        to="/add/hospital"
                        className="flex items-center px-4 py-2 text-gray-700 hover:bg-gray-50 transition-colors"
                      >
                        <Building className="h-5 w-5 mr-2" />
                        병원 추가
                      </Link>
                      <Link
                        to="/saved-doctors"
                        className="flex items-center px-4 py-2 text-gray-700 hover:bg-gray-50 transition-colors"
                      >
                        <Heart className="h-5 w-5 mr-2" />
                        저장된 의사
                      </Link>
                      <Link
                        to="/chat"
                        className="flex items-center px-4 py-2 text-gray-700 hover:bg-gray-50 transition-colors"
                      >
                        <MessageSquare className="h-5 w-5 mr-2" />
                        AI 증상체크
                      </Link>
                      <button
                        onClick={handleLogout}
                        className="flex items-center w-full text-left px-4 py-2 text-gray-700 hover:bg-gray-50 transition-colors"
                      >
                        <LogOut className="h-5 w-5 mr-2" />
                        로그아웃
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex items-center space-x-4">
                  <Link
                    to="/register"
                    className="px-4 py-2 text-sm font-medium text-gray-700 border border-gray-300 rounded hover:bg-gray-100"
                  >
                    회원가입
                  </Link>
                  <Link
                    to="/login"
                    className="px-4 py-2 text-sm font-medium text-white bg-blue-500 rounded hover:bg-blue-600"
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
                {isOpen ? (
                  <X className="h-6 w-6 text-black/45" />
                ) : (
                  <Menu className="h-6 w-6 text-black/45" />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile menu */}
        {isOpen && (
          <div
            ref={menuRef}
            className="md:hidden bg-white backdrop-blur-lg border-t border-gray-500/30"
          >
            <div className="px-4 py-3 space-y-2">
              {/* Home Link in Mobile Menu */}
              <Link
                to="/"
                className="flex items-center px-4 py-3 text-gray-700 hover:bg-white/10 rounded-lg transition-colors"
              >
                <Home className="h-5 w-5 mr-3" />홈
              </Link>

              {/* Back Button in Mobile Menu - only if not on root route */}
              {!isRootRoute && (
                <button
                  onClick={handleGoBack}
                  className="flex items-center w-full px-4 py-3 text-gray-700 hover:bg-white/10 rounded-lg transition-colors"
                >
                  <ArrowLeft className="h-5 w-5 mr-3" />
                  뒤로가기
                </button>
              )}

              {isAuthenticated ? (
                <>
                  <Link
                    to="/edit-profile"
                    className="flex items-center px-4 py-3 text-gray-700 hover:bg-white/10 rounded-lg transition-colors"
                  >
                    <Edit className="h-5 w-5 mr-3" />
                    프로필 수정
                  </Link>
                  {user && user.role === "admin" && (
                    <Link
                      to="/admin/dashboard/user"
                      className="flex items-center px-4 py-3 text-gray-700 hover:bg-white/10 rounded-lg transition-colors"
                    >
                      <LayoutDashboard className="h-5 w-5 mr-3" />
                      관리자 대시보드
                    </Link>
                  )}
                  <Link
                    to="/myratings"
                    className="flex items-center px-4 py-3 text-gray-700 hover:bg-white/10 rounded-lg transition-colors"
                  >
                    <Star className="h-5 w-5 mr-3" />내 평가
                  </Link>

                  <Link
                    to="/add/doctor"
                    className="flex items-center px-4 py-3 text-gray-700 hover:bg-white/10 rounded-lg transition-colors"
                  >
                    <Stethoscope className="h-5 w-5 mr-3" />
                    의사 추가
                  </Link>
                  <Link
                    to="/add/hospital"
                    className="flex items-center px-4 py-3 text-gray-700 hover:bg-white/10 rounded-lg transition-colors"
                  >
                    <Building className="h-5 w-5 mr-3" />
                    병원 추가
                  </Link>
                  <Link
                    to="/saved-doctors"
                    className="flex items-center px-4 py-3 text-gray-700 hover:bg-white/10 rounded-lg transition-colors"
                  >
                    <Heart className="h-5 w-5 mr-3" />
                    저장된 의사
                  </Link>
                  <Link
                    to="/chat"
                    className="flex items-center px-4 py-3 text-gray-700 hover:bg-white/10 rounded-lg transition-colors"
                  >
                    <MessageSquare className="h-5 w-5 mr-2" />
                    AI 증상체크
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="flex items-center w-full px-4 py-3 text-gray-700 hover:bg-white/10 rounded-lg transition-colors"
                  >
                    <LogOut className="h-5 w-5 mr-3" />
                    로그아웃
                  </button>
                </>
              ) : (
                <div className="flex flex-col space-y-2 px-4 py-2">
                  <Link
                    to="/register"
                    className="w-full text-center text-black/55 border hover:bg-white/10 px-4 py-3 rounded-lg transition-colors"
                  >
                    회원가입
                  </Link>
                  <Link
                    to="/login"
                    className="w-full text-center bg-gradient-to-r from-blue-500 to-indigo-500 text-white border px-4 py-3 rounded-lg hover:opacity-90 transition-opacity"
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
