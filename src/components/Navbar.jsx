
import React, { useState } from 'react'
import { Link } from 'react-router-dom';
import { Menu, X, Stethoscope } from 'lucide-react';

const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  return (
    <>
      <nav className="bg-white shadow-sm fixed w-full top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            {/* Logo */}
            <div className="flex items-center">
              <Stethoscope className="h-8 w-8 text-green-500" />
              <span className="ml-2 text-xl font-bold text-gray-800">DoctorHaus</span>
            </div>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center space-x-4">
              <Link className="bg-blue-500 text-white px-4 py-2 rounded-md hover:bg-blue-600 transition-colors">
                회원가입
              </Link>
              <Link className="text-gray-600 hover:text-gray-900 px-3 py-2">
                로그인
              </Link>
            </div>

            {/* Mobile menu button */}
            <div className="md:hidden">
              <Link
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="text-gray-600 hover:text-gray-900"
              >
                {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </Link>
            </div>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <div className="md:hidden">
            <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
            
              <Link className="w-full text-left bg-blue-500 text-white px-4 py-2 rounded-md hover:bg-blue-600 transition-colors">
                회원가입
              </Link>
              <Link className="w-full text-left text-gray-600 hover:text-gray-900 px-3 py-2">
                로그인
              </Link>
            </div>
          </div>
        )}
      </nav>
    </>
  )
}

export default Navbar
