import React, { useEffect, useState, useCallback } from 'react';
import { 
  Search, 
  Edit, 
  Trash2, 
  Star,
  MapPin,
  Stethoscope,
  Clock,
  Plus,
  Filter,
  X,
  AlertTriangle
} from 'lucide-react';
import { useSnackbar } from 'notistack';
import Sidebar from '../Sidebar';
import { useDispatch, useSelector } from 'react-redux';
import axios from '../../../utils/Axios';
import { Link, useNavigate } from 'react-router-dom';
import {deleteAdminDoctor} from '../../../store/actions/doctoraction'
const AdminDashboardDoctor = () => {
  // Search states
  const [searchFilters, setSearchFilters] = useState({
    doctorName: '',
    hospitalName: '',
    userName: '',
    specialty: ''
  });
  const [debouncedSearchFilters, setDebouncedSearchFilters] = useState({
    doctorName: '',
    hospitalName: '',
    userName: '',
    specialty: ''
  });
  const [showFilters, setShowFilters] = useState(false);
  
  // Other states
  const [currentPage, setCurrentPage] = useState(1);
  const [localDoctors, setLocalDoctors] = useState([]);
  const [localLoading, setLocalLoading] = useState(false);
  const [localError, setLocalError] = useState(null);
  const [totalDoctors, setTotalDoctors] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [doctorsPerPage] = useState(10);
  //delete
   const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [doctortoDelete, setdoctortoDelete] = useState(null);
    const [isDeleting, setIsDeleting] = useState(false);
  const dispatch = useDispatch();
  const { enqueueSnackbar } = useSnackbar();
  const navigate = useNavigate();
  // Helper function to extract error message
  const getErrorMessage = (error) => {
    if (error?.response?.data?.ErrorResponse?.message) {
      return error.response.data.ErrorResponse.message;
    }
    if (error?.response?.data?.message) {
      return error.response.data.message;
    }
    if (error?.message) {
      return error.message;
    }
    if (typeof error === 'string') {
      return error;
    }
    return 'An unexpected error occurred';
  };

  
  

  // Handle edit doctor
  const handleEditDoctor = (doctor) => {
    navigate(`/admin/dashboard/doctor/edit/${doctor._id}`)
  };

  // Debounce search filters
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchFilters(searchFilters);
    }, 500);

    return () => clearTimeout(timer);
  }, [searchFilters]);

  // Fetch doctors function
  const fetchDoctors = async (filters = {}) => {
    setLocalLoading(true);
    setLocalError(null);
    
    try {
      const token = localStorage.getItem("userToken");
      
      if (!token) {
        const errorMsg = "Please login to continue";
        setLocalError(errorMsg);
        enqueueSnackbar(errorMsg, { variant: 'error' });
        setLocalLoading(false);
        return;
      }

      // Build query parameters
      const searchQuery = {
        page: currentPage,
      };

      // Add search filters if they exist
      if (filters.doctorName && filters.doctorName.trim()) {
        searchQuery.doctorName = filters.doctorName.trim();
      }
      if (filters.hospitalName && filters.hospitalName.trim()) {
        searchQuery.hospitalName = filters.hospitalName.trim();
      }
      if (filters.userName && filters.userName.trim()) {
        searchQuery.userName = filters.userName.trim();
      }
      if (filters.specialty && filters.specialty.trim()) {
        searchQuery.specialty = filters.specialty.trim();
      }

      const { data } = await axios.get("/api/v1/doctors/getAdmindoctors", {
        params: searchQuery,
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (data.SuccessResponse && data.SuccessResponse.success) {
        const responseData = data.SuccessResponse.data;
        console.log(responseData);
        
        setLocalDoctors(responseData.doctors || []);
        setTotalDoctors(responseData.totalItems || responseData.totalDoctors || responseData.total || 0);
        setTotalPages(responseData.totalPages || Math.ceil((responseData.totalItems || responseData.totalDoctors || responseData.total || 0) / doctorsPerPage));
        
        setLocalError(null);
      } else if (data.ErrorResponse) {
        const errorMsg = data.ErrorResponse.message || 'Failed to fetch doctors';
        setLocalError(errorMsg);
        enqueueSnackbar(errorMsg, { variant: 'error' });
        setLocalDoctors([]);
        setTotalDoctors(0);
        setTotalPages(0);
      } else {
        const errorMsg = 'Unexpected response format';
        setLocalError(errorMsg);
        enqueueSnackbar(errorMsg, { variant: 'error' });
        setLocalDoctors([]);
        setTotalDoctors(0);
        setTotalPages(0);
      }
      
    } catch (err) {
      console.error('Fetch doctors error:', err);
      const errorMsg = getErrorMessage(err);
      setLocalError(errorMsg);
      enqueueSnackbar(errorMsg, { variant: 'error' });
      setLocalDoctors([]);
      setTotalDoctors(0);
      setTotalPages(0);
    } finally {
      setLocalLoading(false);
    }
  };

  // Load all doctors on component mount
  useEffect(() => {
    fetchDoctors({});
  }, [currentPage]);

  // Search doctors when debounced search filters change
  useEffect(() => {
    if (currentPage === 1) {
      fetchDoctors(debouncedSearchFilters);
    } else {
      setCurrentPage(1);
    }
  }, [debouncedSearchFilters]);

  // Separate effect for page changes
  useEffect(() => {
    if (currentPage > 1) {
      fetchDoctors(debouncedSearchFilters);
    }
  }, [currentPage]);

  // Handle search input changes
  const handleSearchChange = (field, value) => {
    setSearchFilters(prev => ({
      ...prev,
      [field]: value
    }));
  };

   // Handle delete user - show confirmation modal
    const handleDeleteDoctor = (user) => {
      setdoctortoDelete(user);
      setShowDeleteModal(true);
    };
  
    // Confirm delete user
    const confirmDeleteUser = async () => {
      if (!doctortoDelete) return;
      
      setIsDeleting(true);
      try {
        await dispatch(deleteAdminDoctor(doctortoDelete.id || doctortoDelete._id, enqueueSnackbar));
        // Refresh the user list after successful deletion
        fetchDoctors({});
        setShowDeleteModal(false);
        setdoctortoDelete(null);
      } catch (error) {
        console.error('Delete error:', error);
      } finally {
        setIsDeleting(false);
      }
    };
  
    // Cancel delete
    const cancelDelete = () => {
      setShowDeleteModal(false);
      setdoctortoDelete(null);
    };

  // Clear all filters
  const clearAllFilters = () => {
    setSearchFilters({
      doctorName: '',
      hospitalName: '',
      userName: '',
      specialty: ''
    });
  };

  // Check if any filter is active
  const hasActiveFilters = Object.values(searchFilters).some(value => value.trim() !== '');

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <Sidebar /> 

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="bg-white shadow-sm border-b px-6 py-4">
          <div className="max-md:flex-col flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">의사 관리 (Doctor Management)</h1>
              <p className="text-gray-600">의사 계정 관리 및 모니터링 (Manage and monitor doctor accounts)</p>
            </div>
            <Link to={`/admin/dashboard/doctor/add`} className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center gap-2">
              <Plus className="w-4 h-4" />
              의사 추가 (Add Doctor)
            </Link>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-auto p-6">
          {/* Search and Filters */}
          <div className="mb-6 space-y-4">
            {/* Quick Search */}
            <div className="flex items-center gap-4">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="text"
                  placeholder="의사 이름 검색... (Search by doctor name...)"
                  value={searchFilters.doctorName}
                  onChange={(e) => handleSearchChange('doctorName', e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <button
                onClick={() => setShowFilters(!showFilters)}
                className={`px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center gap-2 ${
                  showFilters ? 'bg-gray-50' : ''
                }`}
              >
                <Filter className="w-4 h-4" />
                고급 필터 (Advanced Filters)
              </button>
              {hasActiveFilters && (
                <button
                  onClick={clearAllFilters}
                  className="px-4 py-2 text-red-600 border border-red-300 rounded-lg hover:bg-red-50 flex items-center gap-2"
                >
                  <X className="w-4 h-4" />
                  필터 초기화 (Clear)
                </button>
              )}
              {localLoading && (
                <div className="text-sm text-gray-500">검색 중... (Searching...)</div>
              )}
            </div>

            {/* Advanced Filters */}
            {showFilters && (
              <div className="bg-white p-4 rounded-lg border border-gray-200">
                <h3 className="text-sm font-medium text-gray-700 mb-3">고급 검색 필터 (Advanced Search Filters)</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">
                      병원명 (Hospital Name)
                    </label>
                    <input
                      type="text"
                      placeholder="병원명 검색..."
                      value={searchFilters.hospitalName}
                      onChange={(e) => handleSearchChange('hospitalName', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">
                      사용자명 (User Name)
                    </label>
                    <input
                      type="text"
                      placeholder="사용자명 검색..."
                      value={searchFilters.userName}
                      onChange={(e) => handleSearchChange('userName', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">
                      전문분야 (Specialty)
                    </label>
                    <input
                      type="text"
                      placeholder="전문분야 검색..."
                      value={searchFilters.specialty}
                      onChange={(e) => handleSearchChange('specialty', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                </div>
              </div>
            )}
            
            {/* Active Filters Display */}
            {hasActiveFilters && (
              <div className="flex flex-wrap gap-2">
                {Object.entries(searchFilters).map(([key, value]) => {
                  if (!value.trim()) return null;
                  
                  const labels = {
                    doctorName: '의사명',
                    hospitalName: '병원명',
                    userName: '사용자명',
                    specialty: '전문분야'
                  };
                  
                  return (
                    <span key={key} className="inline-flex items-center gap-1 px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs">
                      {labels[key]}: {value}
                      <button
                        onClick={() => handleSearchChange(key, '')}
                        className="hover:bg-blue-200 rounded-full p-0.5"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  );
                })}
              </div>
            )}
            
            {/* Error Display */}
            {localError && (
              <div className="mt-2 p-3 bg-red-100 border border-red-300 text-red-700 rounded-lg">
                {getErrorMessage(localError)}
              </div>
            )}
          </div>

          {/* Doctors Table */}
          <div className="bg-white rounded-lg shadow-sm border overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b">
                  <tr>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">번호 (#)</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">이름 (Name)</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">전문분야 (Specialty)</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">병원 (Hospital)</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">사용자 (User)</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">평점 (Rating)</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">응급의료 (Urgent Care)</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">등록일 (Created)</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">액션 (Actions)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {localDoctors && localDoctors.length > 0 ? (
                    localDoctors.map((doctor, index) => (
                      <tr key={doctor._id || doctor.id || index} className="hover:bg-gray-50">
                        <td className="py-3 px-4 text-gray-900">{(currentPage - 1) * doctorsPerPage + index + 1}</td>
                        <td className="py-3 px-4">
                          <div className="flex items-center">
                            <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                              <Stethoscope className="w-4 h-4 text-green-600" />
                            </div>
                            <span className="ml-3 text-gray-900">{doctor.name || 'N/A'}</span>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-gray-600">
                          <div className="flex flex-wrap gap-1">
                            {doctor.specialty && doctor.specialty.length > 0 ? (
                              doctor.specialty.map((spec, idx) => (
                                <span key={idx} className="inline-block bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-xs">
                                  {spec}
                                </span>
                              ))
                            ) : (
                              <span className="text-gray-400">N/A</span>
                            )}
                          </div>
                        </td>
                        <td className="py-3 px-4 text-gray-600">
                          <div className="flex items-center gap-1">
                            <MapPin className="w-4 h-4 text-gray-400" />
                            <span>{doctor.hospital?.name || doctor.hospitalInfo?.name || 'N/A'}</span>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-gray-600">
                          <span>{doctor.user?.username || doctor.userInfo?.username || 'N/A'}</span>
                        </td>
                        <td className="py-3 px-4 text-gray-600">
                          <div className="flex items-center gap-1">
                            <Star className="w-4 h-4 text-yellow-400 fill-current" />
                            <span>{doctor.rating ? doctor.rating.toFixed(1) : '0.0'}</span>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-1">
                            <Clock className="w-4 h-4 text-gray-400" />
                            <span className={`px-2 py-1 rounded-full text-xs ${
                              doctor.providesUrgentCare 
                                ? 'bg-green-100 text-green-800' 
                                : 'bg-gray-100 text-gray-800'
                            }`}>
                              {doctor.providesUrgentCare ? '가능 (Available)' : '불가능 (Not Available)'}
                            </span>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-gray-600">
                          {doctor.createdAt ? 
                            new Date(doctor.createdAt).toLocaleDateString('ko-KR') : 'N/A'
                          }
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2">
                            <button 
                              onClick={() => handleEditDoctor(doctor)}
                              className="cursor-pointer p-1 text-blue-600 hover:bg-blue-100 rounded transition-colors"
                              title="수정 (Edit)"
                              disabled={localLoading}
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                            <button 
                              onClick={() => handleDeleteDoctor(doctor)}
                              className="cursor-pointer p-1 text-red-600 hover:bg-red-100 rounded transition-colors"
                              title="삭제 (Delete)"
                              disabled={localLoading}
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="9" className="py-8 px-4 text-center text-gray-500">
                        {localLoading ? 
                          '검색 중... (Searching...)' : 
                          localError ?
                            '오류가 발생했습니다 (An error occurred)' :
                            hasActiveFilters ? 
                              '검색 결과가 없습니다 (No doctors found)' : 
                              '의사 목록을 불러오는 중... (Loading doctors...)'
                        }
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Pagination */}
          {localDoctors && localDoctors.length > 0 && !localError && (
            <div className="mt-6 flex items-center justify-between">
              <p className="text-sm text-gray-600">
                총 {totalDoctors}명 중 {(currentPage - 1) * doctorsPerPage + 1}-{Math.min(currentPage * doctorsPerPage, totalDoctors)}명 표시 중 
                (Showing {(currentPage - 1) * doctorsPerPage + 1}-{Math.min(currentPage * doctorsPerPage, totalDoctors)} of {totalDoctors} doctors)
              </p>
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1 || localLoading}
                  className="px-3 py-1 border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  이전 (Previous)
                </button>
                <span className="px-3 py-1 bg-blue-600 text-white rounded">{currentPage}</span>
                <span className="px-2 py-1 text-gray-600">of {totalPages}</span>
                <button 
                  onClick={() => setCurrentPage(prev => prev + 1)}
                  disabled={localLoading || currentPage >= totalPages}
                  className="px-3 py-1 border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  다음 (Next)
                </button>
              </div>
            </div>
          )}
        </main>
      </div>
            {showDeleteModal && (
                  <div className="fixed inset-0 bg-black/50  flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center">
                          <AlertTriangle className="w-6 h-6 text-red-600 mr-2" />
                          <h3 className="text-lg font-semibold text-gray-900">
                            사용자 삭제 확인 (Confirm Delete User)
                          </h3>
                        </div>
                        <button
                          onClick={cancelDelete}
                          className="text-gray-400 hover:text-gray-600"
                          disabled={isDeleting}
                        >
                          <X className="w-5 h-5" />
                        </button>
                      </div>
                      
                      <div className="mb-6">
                        <p className="text-gray-600 mb-2">
                          정말로 이 사용자를 삭제하시겠습니까? (Are you sure you want to delete this user?)
                        </p>
                        {doctortoDelete && (
                          <div className="bg-gray-50 p-3 rounded-lg">
                            <p className="font-medium text-gray-900">
                              {doctortoDelete.name || doctortoDelete.username || 'N/A'}
                            </p>
                            <p className="text-sm text-gray-600">
                              {doctortoDelete.email || 'N/A'}
                            </p>
                          </div>
                        )}
                        <p className="text-sm text-red-600 mt-2">
                          이 작업은 되돌릴 수 없습니다. (This action cannot be undone.)
                        </p>
                      </div>
                      
                      <div className="flex justify-end space-x-3">
                        <button
                          onClick={cancelDelete}
                          disabled={isDeleting}
                          className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          취소 (Cancel)
                        </button>
                        <button
                          onClick={confirmDeleteUser}
                          disabled={isDeleting}
                          className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
                        >
                          {isDeleting ? (
                            <>
                              <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                              </svg>
                              삭제 중... (Deleting...)
                            </>
                          ) : (
                            '삭제 (Delete)'
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                )}
     
    </div>
  );
};

export default AdminDashboardDoctor;