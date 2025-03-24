import React, { useEffect, useRef, useState } from 'react';
import { Menu, X, Search, User, Heart, Building2, LogOut, UserCircle, Edit, Star, Stethoscope, Building } from 'lucide-react';
import gsap from 'gsap';
import { useDispatch, useSelector } from 'react-redux';
import {userLogout,fetchUserProfile} from '../store/actions/useraction'
import { Link } from 'react-router-dom';
const Nav= () => {
  const {isAuthenticated,user} = useSelector((state) => state.User);
  const [isOpen, setIsOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const menuRef = useRef(null);
  const profileRef = useRef(null);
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
    <div className="md:p-3 w-full h-fit z-50 fixed">
        <nav className="bg-gray-600/40 md:border md:border-gray-400 backdrop-blur-lg w-full md:rounded-3xl shadow-sm">
        <div className="max-w-7xl mx-auto px-4  sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-24">
            {/* Logo */}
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

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center space-x-8">
                
                <div className="relative">
                <button
                    onClick={() => setIsProfileOpen(!isProfileOpen)}
                    className="flex items-center cursor-pointer text-white hover:text-gray-900"
                >
                    <User className="h-7 w-7" />
                </button>

                {/* Profile Dropdown */}
                {isProfileOpen && (
                     <div
                     ref={profileRef}
                     className="absolute right-0 mt-2 w-56 bg-gray-50 rounded-lg shadow-lg py-2"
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
            </div>

            {/* Mobile menu button */}
            <div className="md:hidden">
                <button
                onClick={() => setIsOpen(!isOpen)}
                className="text-white hover:text-gray-900 focus:outline-none"
                >
                {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
                </button>
            </div>
            </div>
        </div>

        {/* Mobile menu */}
        {isOpen && (
            <div ref={menuRef} className="md:hidden rounded bg-gray-50">
            <div className="px-2 pt-2 pb-3 space-y-1">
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
            </div>
        )}
        </nav>
    </div>
  );
};

export default Nav