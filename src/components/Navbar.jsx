
import React, { useState } from 'react'
import { Link } from 'react-router-dom';
import { Menu, X, Stethoscope, User } from 'lucide-react';

const Navbar = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <div className='p-3 w-full h-fit z-50 fixed'>
     <nav className="bg-gray-600/40 border border-gray-400 backdrop-blur-lg   w-full  rounded-3xl shadow-sm ">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-24">
            <div className="flex items-center space-x-8">
              <div className="flex items-center">
                
                <div className="ml-3">
                  <span className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-blue-500 text-white bg-clip-text">DoctorHaus</span>
                  <span className="hidden md:block text-xs text-gray-50 -mt-1">나에게 맞는 의사 찾기</span>
                </div>
              </div>
             
            </div>
            <div className="hidden md:flex items-center space-x-4">
              <Link to='/register' className="text-gray-50 hover:text-gray-900 px-4 py-3 rounded-lg transition-colors">
                회원가입
              </Link>
              <Link to='/login' className="bg-gradient-to-r from-blue-500 to-indigo-500 text-gray-50 px-6 py-3 rounded-lg hover:opacity-90 transition-opacity">
                로그인
              </Link>
            </div>
            <div className="md:hidden flex items-center">
              <Link onClick={() => setIsMobileMenuOpen(true)} className="text-gray-600">
                <Menu className="h-6 w-6" />
              </Link>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="fixed inset-0 bg-black bg-opacity-50 z-50">
            <div className="fixed inset-y-0 right-0 w-64 bg-white shadow-lg p-6">
              <div className="flex justify-between items-center mb-8">
                <span className="text-xl font-bold text-gray-900">메뉴</span>
                <button onClick={() => setIsMobileMenuOpen(false)} className="text-gray-50">
                  <X className="h-6 w-6" />
                </button>
              </div>
              <div className="flex flex-col space-y-4">
                
                <button className="text-gray-600 hover:text-gray-900 py-2 text-left">
                  회원가입
                </button>
                <button className="bg-gradient-to-r from-indigo-600 to-blue-500 text-white px-6 py-2 rounded-lg hover:opacity-90 transition-opacity">
                  로그인
                </button>
              </div>
            </div>
          </div>
        )}
      </nav>
    </div>
  )
}

export default Navbar
