import React from 'react';
import { Link, useLocation, Outlet } from 'react-router-dom';
import { UserCircle, Building2, Stethoscope } from 'lucide-react';
import Nav from '../Nav';

function Update() {
  const location = useLocation();
  
  const isActive = (path) => {
    return location.pathname === path;
  };

  const getLinkStyles = (path) => {
    return `flex items-center gap-2 px-6 py-3 rounded-lg transition-all duration-200 ${
      isActive(path)
        ? 'bg-blue-500 text-white shadow-lg shadow-blue-500/30'
        : 'text-gray-600 hover:bg-blue-50 hover:text-blue-600'
    }`;
  };

  return (
    <>
    <Nav/>
    <div className="min-h-screen pt-[18vh] bg-white flex items-center justify-center p-4">
      <div className="w-full max-w-4xl bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-400">
        {/* Header */}
        <div className="p-8 bg-gray-100">
          <h1 className="text-3xl font-bold text-gray-700 text-center">
            정보 업데이트 (Update Information)
          </h1>
          <p className="text-black/50 text-center mt-2">
            업데이트할 카테고리 선택 (Select a category to update)
          </p>
        </div>
        
        {/* Main Content */}
        <div className="p-8">
          {/* Navigation Menu */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-8">
            <Link 
              to="/update/user" 
              className={getLinkStyles('/update/user')}
            >
              <UserCircle size={24} />
              <span className="font-medium">사용자 업데이트 (Update User)</span>
            </Link>
            
            <Link 
              to="/update/hospital" 
              className={getLinkStyles('/update/hospital')}
            >
              <Building2 size={24} />
              <span className="font-medium">병원 업데이트 (Update Hospital)</span>
            </Link>
            
            <Link 
              to="/update/doctor" 
              className={getLinkStyles('/update/doctor')}
            >
              <Stethoscope size={24} />
              <span className="font-medium">의사 업데이트 (Update Doctor)</span>
            </Link>
          </div>
          
          {/* Content Area */}
          <div className="bg-gray-50 rounded-xl p-8 shadow-inner">
            <Outlet />
          </div>
        </div>
      </div>
    </div>
    </>
  );
}

export default Update;