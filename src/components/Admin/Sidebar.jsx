import { Building2,  Menu, Star, UserCheck, Users, X } from 'lucide-react';
import React, { useState } from 'react'
import { Link } from 'react-router-dom';

const Sidebar = () => {
  const [activeSection, setActiveSection] = useState('users');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  
  const sidebarItems = [
    {href:"/admin/dashboard/user" ,id: 'users', label: '사용자 관리', en:'(Manage Users)',icon: Users },
    {href:"/admin/dashboard/doctor" ,id: 'ratings', label: '평점 관리' ,en:'(Manage Ratings)',icon: Star },
    {href:"/admin/dashboard/" ,id: 'doctors', label: '의사 관리 ', en:'(Manage Doctors)',icon: UserCheck },
    {href:"/admin/dashboard/" ,id: 'hospitals', label: '병원 관리', en:'(Manage Hospitals)',icon: Building2 }
  ];

  return (
    <div className='h-screen'>
      <div className={`${sidebarOpen ? 'w-64' : 'w-16'} bg-slate-800 h-full text-white transition-all duration-300 flex flex-col`}>
        {/* Header */}
        <div className="p-4 border-b border-slate-700">
          <div className="flex items-center justify-between">
            <div className={`flex items-center ${sidebarOpen ? '' : 'justify-center'}`}>
              <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center">
                <UserCheck className="w-5 h-5" />
              </div>
              {sidebarOpen && <span className="ml-3 font-bold text-lg">DoctorHaus</span>}
            </div>
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-1 hover:bg-slate-700 rounded"
            >
              {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4">
          <div className="space-y-2">
            {sidebarItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  to={`${item.href}`}
                  key={item.id}
                  onClick={() => setActiveSection(item.id)}
                  className={`w-full flex items-center ${sidebarOpen ? 'px-4' : 'justify-center'} py-3 rounded-lg transition-colors ${
                    activeSection === item.id
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-300 hover:bg-slate-700 hover:text-white'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <div className='flex flex-col'>
                     {sidebarOpen && <h2 className="ml-3">{item.label}</h2>}
                  {sidebarOpen && <h2 className="ml-3">{item.en}</h2>}
                  </div>
                </Link>
              );
            })}
          </div>
        </nav>

        {/* Admin Info */}
        {sidebarOpen && (
          <div className="p-4 border-t border-slate-700">
            <div className="flex items-center">
              <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                <span className="text-sm font-medium">A</span>
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium">관리자 (Admin)</p>
                <p className="text-xs text-slate-400">시스템 관리자 (Administrator)</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default Sidebar