import React, { useEffect, useState, useCallback } from 'react';
import { 
  Search, 
  Edit, 
  Trash2, 
  X,
  AlertTriangle,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { useSnackbar } from 'notistack';
import Sidebar from '../Sidebar';
import { searchUsers, clearUserError, clearUserMessage,deleteAdminUserProfile, clearUsers } from '../../../store/actions/useraction';
import { useDispatch, useSelector } from 'react-redux';
import axios from '../../../utils/Axios'

const AdminDashboardUser = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [localUsers, setLocalUsers] = useState([]); // Local state for users
  const [localLoading, setLocalLoading] = useState(false); // Local loading state
  const [localError, setLocalError] = useState(null); // Local error state
  const [totalUsers, setTotalUsers] = useState(0); // For total user count
  const [totalPages, setTotalPages] = useState(0); // For total pages
  const [usersPerPage] = useState(10); // Items per page
  const [isMobile, setIsMobile] = useState(false);
  
  // Delete confirmation modal state
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const dispatch = useDispatch();
  const { enqueueSnackbar } = useSnackbar();
  
  // Get data from Redux store
  const { users, loading, error, message } = useSelector((state) => state.User);

  // Check if device is mobile
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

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

  // Handle delete user - show confirmation modal
  const handleDeleteUser = (user) => {
    setUserToDelete(user);
    setShowDeleteModal(true);
  };

  // Confirm delete user
  const confirmDeleteUser = async () => {
    if (!userToDelete) return;
    
    setIsDeleting(true);
    try {
      await dispatch(deleteAdminUserProfile(userToDelete.id || userToDelete._id, enqueueSnackbar));
      // Refresh the user list after successful deletion
      fetchUsers(debouncedSearchTerm);
      setShowDeleteModal(false);
      setUserToDelete(null);
    } catch (error) {
      console.error('Delete error:', error);
    } finally {
      setIsDeleting(false);
    }
  };

  // Cancel delete
  const cancelDelete = () => {
    setShowDeleteModal(false);
    setUserToDelete(null);
  };

  // Debounce search term
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
    }, 500); // 500ms delay

    return () => clearTimeout(timer);
  }, [searchTerm]);

  // Fetch users function
  const fetchUsers = async (searchTerm = '') => {
    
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

      const searchQuery = {
        search: searchTerm.trim(), // Pass the search term (empty string for all users)
        page: currentPage,
      };

      const { data } = await axios.get("/api/v1/user/getusers", {
        params: searchQuery,
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      // Check for success response
      if (data.SuccessResponse && data.SuccessResponse.success) {
        const responseData = data.SuccessResponse.data;
        
        setLocalUsers(responseData.users || []);
        
        // Fix: Set totalUsers and totalPages correctly
        setTotalUsers(responseData.totalUsers || responseData.total || 0);
        setTotalPages(responseData.totalPages || Math.ceil((responseData.totalUsers || responseData.total || 0) / usersPerPage));
        
        setLocalError(null); // Clear any previous errors
      } else if (data.ErrorResponse) {
        // Handle API error response
        const errorMsg = data.ErrorResponse.message || 'Failed to fetch users';
        setLocalError(errorMsg);
        enqueueSnackbar(errorMsg, { variant: 'error' });
        setLocalUsers([]);
        setTotalUsers(0);
        setTotalPages(0);
      } else {
        // Handle unexpected response structure
        const errorMsg = 'Unexpected response format';
        setLocalError(errorMsg);
        enqueueSnackbar(errorMsg, { variant: 'error' });
        setLocalUsers([]);
        setTotalUsers(0);
        setTotalPages(0);
      }
      
    } catch (err) {
      console.error('Fetch users error:', err);
      const errorMsg = getErrorMessage(err);
      setLocalError(errorMsg);
      enqueueSnackbar(errorMsg, { variant: 'error' });
      setLocalUsers([]);
      setTotalUsers(0);
      setTotalPages(0);
    } finally {
      setLocalLoading(false);
    }
  };

  // Load all users on component mount
  useEffect(() => {
    fetchUsers(''); // Load all users initially with empty search
  }, [currentPage]);

  // Search users when debounced search term changes
  useEffect(() => {
    if (currentPage === 1) {
      fetchUsers(debouncedSearchTerm);
    } else {
      setCurrentPage(1); // Reset to first page when searching
    }
  }, [debouncedSearchTerm]);

  // Separate effect for page changes
  useEffect(() => {
    if (currentPage > 1) {
      fetchUsers(debouncedSearchTerm);
    }
  }, [currentPage]);

  // Handle search input change
  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
    // Page reset is handled in the useEffect
  };

  // Clear error and message on component unmount
  useEffect(() => {
    return () => {
      dispatch(clearUserError());
      dispatch(clearUserMessage());
    };
  }, [dispatch]);

  // Show error message if exists (for Redux errors)
  useEffect(() => {
    if (error) {
      console.error('Redux Search error:', error);
      const errorMsg = getErrorMessage(error);
      enqueueSnackbar(errorMsg, { variant: 'error' });
    }
  }, [error, enqueueSnackbar]);

  // Show success message if exists (for Redux messages)
  useEffect(() => {
    if (message) {
      console.log('Redux Message:', message);
      enqueueSnackbar(message, { variant: 'success' });
    }
  }, [message, enqueueSnackbar]);

  // Use local state for display, fallback to Redux state if needed
  const displayUsers = localUsers.length > 0 ? localUsers : (users || []);
  const displayLoading = localLoading || loading;
  const displayError = localError || error;

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <Sidebar /> 

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden min-w-0">
        {/* Header */}
        <header className="bg-white shadow-sm border-b px-4 md:px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="min-w-0 flex-1">
              <h1 className="text-xl md:text-2xl font-bold text-gray-900 truncate">
                사용자 관리 {!isMobile && '(User Management)'}
              </h1>
              <p className="text-sm md:text-base text-gray-600 mt-1 truncate">
                사용자 계정 관리 {!isMobile && '및 모니터링 (Manage and monitor user accounts)'}
              </p>
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-auto p-4 md:p-6">
          {/* Search and Filters */}
          <div className="mb-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
              <div className="relative w-full sm:flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="text"
                  placeholder={isMobile ? "사용자 검색..." : "사용자 검색... (Search users...)"}
                  value={searchTerm}
                  onChange={handleSearchChange}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm md:text-base"
                />
              </div>
              {displayLoading && (
                <div className="text-sm text-gray-500">
                  {isMobile ? "검색 중..." : "검색 중... (Searching...)"}
                </div>
              )}
            </div>
            
            {/* Error Display */}
            {displayError && (
              <div className="mt-2 p-3 bg-red-100 border border-red-300 text-red-700 rounded-lg text-sm">
                {getErrorMessage(displayError)}
              </div>
            )}
          </div>

          {/* Users Table/Cards */}
          {isMobile ? (
            // Mobile Card View
            <div className="space-y-4">
              {displayUsers && displayUsers.length > 0 ? (
                displayUsers.map((user, index) => (
                  <div key={user.id || user._id || index} className="bg-white rounded-lg shadow-sm border p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center flex-1 min-w-0">
                        <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                          <span className="text-sm font-medium text-blue-600">
                            {user.name?.charAt(0).toUpperCase() || user.username?.charAt(0).toUpperCase() || 'U'}
                          </span>
                        </div>
                        <div className="ml-3 min-w-0 flex-1">
                          <h3 className="text-sm font-medium text-gray-900 truncate">
                            {user.name || user.username || 'N/A'}
                          </h3>
                          <p className="text-xs text-gray-600 truncate">{user.email || 'N/A'}</p>
                          <p className="text-xs text-gray-500 mt-1">
                            #{(currentPage - 1) * usersPerPage + index + 1}
                          </p>
                        </div>
                      </div>
                      <button 
                        onClick={() => handleDeleteUser(user)}
                        className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition-colors flex-shrink-0"
                        title="삭제"
                        disabled={displayLoading}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
                      <div>
                        <span className="text-gray-500">전화번호:</span>
                        <p className="font-medium">{user.phone || user.phoneNumber || 'N/A'}</p>
                      </div>
                      <div>
                        <span className="text-gray-500">가입일:</span>
                        <p className="font-medium">
                          {user.joinDate || user.createdAt ? 
                            new Date(user.joinDate || user.createdAt).toLocaleDateString('ko-KR') : 'N/A'
                          }
                        </p>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="bg-white rounded-lg shadow-sm border p-8 text-center">
                  <p className="text-gray-500">
                    {displayLoading ? 
                      '검색 중...' : 
                      displayError ?
                        '오류가 발생했습니다' :
                        searchTerm ? 
                          '검색 결과가 없습니다' : 
                          '검색어를 입력하세요'
                    }
                  </p>
                </div>
              )}
            </div>
          ) : (
            // Desktop Table View
            <div className="bg-white rounded-lg shadow-sm border overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b">
                    <tr>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">번호 (#)</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">이름 (Name)</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">이메일 (Email)</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">전화번호 (Phone)</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">가입일 (Join Date)</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">액션 (Actions)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {displayUsers && displayUsers.length > 0 ? (
                      displayUsers.map((user, index) => (
                        <tr key={user.id || user._id || index} className="hover:bg-gray-50">
                          <td className="py-3 px-4 text-gray-900">{(currentPage - 1) * usersPerPage + index + 1}</td>
                          <td className="py-3 px-4">
                            <div className="flex items-center">
                              <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                                <span className="text-sm font-medium text-blue-600">
                                  {user.name?.charAt(0).toUpperCase() || user.username?.charAt(0).toUpperCase() || 'U'}
                                </span>
                              </div>
                              <span className="ml-3 text-gray-900">{user.name || user.username || 'N/A'}</span>
                            </div>
                          </td>
                          <td className="py-3 px-4 text-gray-600">{user.email || 'N/A'}</td>
                          <td className="py-3 px-4 text-gray-600">{user.phone || user.phoneNumber || 'N/A'}</td>
                          <td className="py-3 px-4 text-gray-600">
                            {user.joinDate || user.createdAt ? 
                              new Date(user.joinDate || user.createdAt).toLocaleDateString('ko-KR') : 'N/A'
                            }
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-2">
                              <button 
                                onClick={() => handleDeleteUser(user)}
                                className="cursor-pointer p-1 text-red-600 hover:bg-red-100 rounded transition-colors"
                                title="삭제 (Delete)"
                                disabled={displayLoading}
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="6" className="py-8 px-4 text-center text-gray-500">
                          {displayLoading ? 
                            '검색 중... (Searching...)' : 
                            displayError ?
                              '오류가 발생했습니다 (An error occurred)' :
                              searchTerm ? 
                                '검색 결과가 없습니다 (No users found)' : 
                                '검색어를 입력하세요 (Enter search term to find users)'
                          }
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Pagination */}
          {displayUsers && displayUsers.length > 0 && !displayError && (
            <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
              <p className="text-sm text-gray-600 text-center sm:text-left">
                총 {totalUsers}명 중 {(currentPage - 1) * usersPerPage + 1}-{Math.min(currentPage * usersPerPage, totalUsers)}명 표시 중
                {!isMobile && ` (Showing ${(currentPage - 1) * usersPerPage + 1}-${Math.min(currentPage * usersPerPage, totalUsers)} of ${totalUsers} users)`}
              </p>
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1 || displayLoading}
                  className="flex items-center px-3 py-1 border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                >
                  <ChevronLeft className="w-4 h-4 mr-1" />
                  {isMobile ? '이전' : '이전 (Previous)'}
                </button>
                <span className="px-3 py-1 bg-blue-600 text-white rounded text-sm">{currentPage}</span>
                <span className="px-2 py-1 text-gray-600 text-sm">of {totalPages}</span>
                <button 
                  onClick={() => setCurrentPage(prev => prev + 1)}
                  disabled={displayLoading || currentPage >= totalPages}
                  className="flex items-center px-3 py-1 border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                >
                  {isMobile ? '다음' : '다음 (Next)'}
                  <ChevronRight className="w-4 h-4 ml-1" />
                </button>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg w-full max-w-md mx-auto">
            <div className="p-4 md:p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center">
                  <AlertTriangle className="w-5 h-5 md:w-6 md:h-6 text-red-600 mr-2 flex-shrink-0" />
                  <h3 className="text-base md:text-lg font-semibold text-gray-900">
                    {isMobile ? '사용자 삭제 확인' : '사용자 삭제 확인 (Confirm Delete User)'}
                  </h3>
                </div>
                <button
                  onClick={cancelDelete}
                  className="text-gray-400 hover:text-gray-600 p-1"
                  disabled={isDeleting}
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <div className="mb-6">
                <p className="text-gray-600 mb-3 text-sm md:text-base">
                  {isMobile ? 
                    '정말로 이 사용자를 삭제하시겠습니까?' : 
                    '정말로 이 사용자를 삭제하시겠습니까? (Are you sure you want to delete this user?)'
                  }
                </p>
                {userToDelete && (
                  <div className="bg-gray-50 p-3 rounded-lg">
                    <p className="font-medium text-gray-900 text-sm md:text-base">
                      {userToDelete.name || userToDelete.username || 'N/A'}
                    </p>
                    <p className="text-sm text-gray-600 truncate">
                      {userToDelete.email || 'N/A'}
                    </p>
                  </div>
                )}
                <p className="text-sm text-red-600 mt-2">
                  {isMobile ? 
                    '이 작업은 되돌릴 수 없습니다.' : 
                    '이 작업은 되돌릴 수 없습니다. (This action cannot be undone.)'
                  }
                </p>
              </div>
              
              <div className="flex flex-col sm:flex-row justify-end gap-3">
                <button
                  onClick={cancelDelete}
                  disabled={isDeleting}
                  className="w-full sm:w-auto px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed text-sm md:text-base order-2 sm:order-1"
                >
                  {isMobile ? '취소' : '취소 (Cancel)'}
                </button>
                <button
                  onClick={confirmDeleteUser}
                  disabled={isDeleting}
                  className="w-full sm:w-auto px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center text-sm md:text-base order-1 sm:order-2"
                >
                  {isDeleting ? (
                    <>
                      <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      {isMobile ? '삭제 중...' : '삭제 중... (Deleting...)'}
                    </>
                  ) : (
                    isMobile ? '삭제' : '삭제 (Delete)'
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboardUser;