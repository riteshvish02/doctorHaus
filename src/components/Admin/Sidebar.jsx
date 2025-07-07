import { Building2, Menu, Star, UserCheck, Users, X } from 'lucide-react';
import React, { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom';

const Sidebar = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false); // Default closed on mobile
  const [isMobile, setIsMobile] = useState(false);
  const location = useLocation();
  
  const sidebarItems = [
    { href: "/admin/dashboard/user", id: 'users', label: '사용자 관리', en: '(Manage Users)', icon: Users },
    { href: "/admin/dashboard/doctor", id: 'doctors', label: '의사 관리', en: '(Manage Doctors)', icon: UserCheck },
    { href: "/admin/dashboard/doctor/add", id: 'doctors', label: '의사 관리', en: '(Manage Doctors)', icon: UserCheck },
    { href: "/admin/dashboard/doctor/edit/:doctorId", id: 'doctors', label: '의사 관리', en: '(Manage Doctors)', icon: UserCheck },
    { href: "/admin/dashboard/hospital", id: 'hospitals', label: '병원 관리', en: '(Manage Hospitals)', icon: Building2 },
    { href: "/admin/dashboard/hospital/add", id: 'hospitals', label: '병원 관리', en: '(Manage Hospitals)', icon: Building2 },
    { href: "/admin/dashboard/hospital/edit/:hospitalId", id: 'hospitals', label: '병원 관리', en: '(Manage Hospitals)', icon: Building2 },
    { href: "/admin/dashboard/docreview", id: 'docreview', label: '의사 리뷰 관리', en: '(Doctor Reviews)', icon: Star },
    { href: "/admin/dashboard/docreview/edit/:id/:reviewId", id: 'docreview', label: '의사 리뷰 관리', en: '(Doctor Reviews)', icon: Star },
    { href: "/admin/dashboard/hosreview", id: 'hosreview', label: '병원 리뷰 관리', en: '(Hospital Reviews)', icon: Star },
    { href: "/admin/dashboard/hosreview/edit/:id/:reviewId", id: 'hosreview', label: '병원 리뷰 관리', en: '(Hospital Reviews)', icon: Star }
  ];

  // Check if device is mobile
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
      // Auto-close sidebar on mobile
      if (window.innerWidth < 768) {
        setSidebarOpen(false);
      } else {
        setSidebarOpen(true);
      }
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Close sidebar when clicking outside on mobile
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (isMobile && sidebarOpen) {
        const sidebar = document.getElementById('sidebar');
        if (sidebar && !sidebar.contains(event.target)) {
          setSidebarOpen(false);
        }
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isMobile, sidebarOpen]);

  // Close sidebar when route changes on mobile
  useEffect(() => {
    if (isMobile) {
      setSidebarOpen(false);
    }
  }, [location.pathname, isMobile]);

  // Determine active section based on current path
  const getActiveSection = () => {
    const path = location.pathname;
    const item = sidebarItems.find(item => {
      // Handle dynamic routes
      if (item.href.includes(':') && 
          path.startsWith(item.href.split('/:')[0])) {
        return true;
      }
      return path === item.href;
    });
    return item ? item.id : '';
  };

  const activeSection = getActiveSection();

  // Group items by category
  const groupedItems = [
    {
      title: 'Management',
      items: sidebarItems.filter(item => ['users', 'doctors', 'hospitals'].includes(item.id))
    },
    {
      title: 'Reviews',
      items: sidebarItems.filter(item => ['docreview', 'hosreview'].includes(item.id))
    }
  ];

  // Remove duplicates (since we have multiple routes for the same section)
  const uniqueItems = groupedItems.map(group => ({
    ...group,
    items: group.items.filter((item, index, self) =>
      index === self.findIndex(i => i.id === item.id)
    )
  }));

  return (
    <>
      {/* Mobile Overlay */}
      {isMobile && sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
      
      {/* Sidebar */}
      <div 
        id="sidebar"
        className={`
          ${isMobile ? 'fixed' : 'relative'} 
          ${sidebarOpen ? (isMobile ? 'translate-x-0' : 'w-64') : (isMobile ? '-translate-x-full' : 'w-16')} 
          ${isMobile ? 'w-64 z-50' : ''}
          bg-slate-800 h-full text-white transition-all duration-300 flex flex-col
          ${isMobile ? 'left-0 top-0' : ''}
        `}
      >
        {/* Header */}
        <div className="p-4 border-b border-slate-700">
          <div className="flex items-center justify-between">
            <div className={`flex items-center ${!sidebarOpen && !isMobile ? 'justify-center' : ''}`}>
              <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center flex-shrink-0">
                <UserCheck className="w-5 h-5" />
              </div>
              {(sidebarOpen || isMobile) && (
                <span className="ml-3 font-bold text-lg whitespace-nowrap">DoctorHaus</span>
              )}
            </div>
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-1 hover:bg-slate-700 rounded flex-shrink-0"
            >
              {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 overflow-y-auto">
          {uniqueItems.map((group) => (
            <div key={group.title} className="mb-6">
              {(sidebarOpen || isMobile) && (
                <h3 className="text-xs uppercase text-slate-400 mb-2 px-2">
                  {group.title}
                </h3>
              )}
              <div className="space-y-2">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link
                      to={item.href.split('/:')[0]} // Use base path for links
                      key={item.id}
                      className={`w-full flex items-center ${
                        sidebarOpen || isMobile ? 'px-4' : 'justify-center px-2'
                      } py-3 rounded-lg transition-colors ${
                        activeSection === item.id
                          ? 'bg-blue-600 text-white'
                          : 'text-slate-300 hover:bg-slate-700 hover:text-white'
                      }`}
                    >
                      <Icon className="w-5 h-5 flex-shrink-0" />
                      {(sidebarOpen || isMobile) && (
                        <div className='flex flex-col ml-3'>
                          <h2 className="text-sm font-medium">{item.label}</h2>
                          <h2 className="text-xs text-slate-400">{item.en}</h2>
                        </div>
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Admin Info */}
        {(sidebarOpen || isMobile) && (
          <div className="p-4 border-t border-slate-700">
            <div className="flex items-center">
              <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center flex-shrink-0">
                <span className="text-sm font-medium">A</span>
              </div>
              <div className="ml-3 min-w-0">
                <p className="text-sm font-medium truncate">관리자 (Admin)</p>
                <p className="text-xs text-slate-400 truncate">시스템 관리자 (Administrator)</p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Mobile Menu Button - Only show when sidebar is closed on mobile */}
      {isMobile && !sidebarOpen && (
        <button
          onClick={() => setSidebarOpen(true)}
          className="fixed top-4 left-4 z-30 p-2 bg-slate-800 text-white rounded-lg shadow-lg md:hidden"
        >
          <Menu className="w-5 h-5" />
        </button>
      )}
    </>
  )
}

export default Sidebar