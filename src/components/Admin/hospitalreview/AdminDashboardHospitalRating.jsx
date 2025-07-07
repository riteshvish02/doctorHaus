import React, { useEffect, useState, useCallback } from 'react';
import { 
  Search, 
  Edit, 
  Trash2, 
  Star,
  MessageSquare,
  User,
  Clock,
  Filter,
  X,
  AlertTriangle,
  Building2,
  ThumbsUp
} from 'lucide-react';
import { useSnackbar } from 'notistack';
import Sidebar from '../Sidebar';
import { useDispatch, useSelector } from 'react-redux';
import axios from '../../../utils/Axios';
// import { Link, useNavigate } from 'react-router-dom';
import {deleteAdminHospitalReview} from '../../../store/actions/hospitalaction'
import { useNavigate } from 'react-router-dom';

const AdminDashboardHospitalRating = () => {
  // Search states
  const [searchFilters, setSearchFilters] = useState({
    hospitalName: '',
    userName: '',
    rating: '',
    comments: ''
  });
  const [debouncedSearchFilters, setDebouncedSearchFilters] = useState({
    hospitalName: '',
    userName: '',
    rating: '',
    comments: ''
  });
  const [showFilters, setShowFilters] = useState(false);
  
  // Other states
  const [currentPage, setCurrentPage] = useState(1);
  const [localReviews, setLocalReviews] = useState([]);
  const [localLoading, setLocalLoading] = useState(false);
  const [localError, setLocalError] = useState(null);
  const [totalReviews, setTotalReviews] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [reviewsPerPage] = useState(10);
  //delete
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [reviewToDelete, setReviewToDelete] = useState(null);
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

  // Handle edit review
  const handleEditReview = (review) => {
    console.log("hccc");
    
    const hospitalId = review.hospital._id;
    navigate(`/admin/dashboard/hosreview/edit/${hospitalId}/${review._id}`)
  };

  // Debounce search filters
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchFilters(searchFilters);
    }, 500);

    return () => clearTimeout(timer);
  }, [searchFilters]);

  // Fetch reviews function
  const fetchReviews = async (filters = {}) => {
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
      if (filters.hospitalName && filters.hospitalName.trim()) {
        searchQuery.hospitalName = filters.hospitalName.trim();
      }
      if (filters.userName && filters.userName.trim()) {
        searchQuery.userName = filters.userName.trim();
      }
      if (filters.rating && filters.rating.trim()) {
        searchQuery.rating = filters.rating.trim();
      }
      if (filters.comments && filters.comments.trim()) {
        searchQuery.comments = filters.comments.trim();
      }

      const { data } = await axios.get("/api/v1/hospital-reviews/get/Adminhosreview", {
        params: searchQuery,
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (data.SuccessResponse && data.SuccessResponse.success) {
        const responseData = data.SuccessResponse.data;
        console.log(responseData);
        
        setLocalReviews(responseData.reviews || []);
        setTotalReviews(responseData.totalItems || responseData.totalReviews || responseData.total || 0);
        setTotalPages(responseData.totalPages || Math.ceil((responseData.totalItems || responseData.totalReviews || responseData.total || 0) / reviewsPerPage));
        
        setLocalError(null);
      } else if (data.ErrorResponse) {
        const errorMsg = data.ErrorResponse.message || 'Failed to fetch reviews';
        setLocalError(errorMsg);
        enqueueSnackbar(errorMsg, { variant: 'error' });
        setLocalReviews([]);
        setTotalReviews(0);
        setTotalPages(0);
      } else {
        const errorMsg = 'Unexpected response format';
        setLocalError(errorMsg);
        enqueueSnackbar(errorMsg, { variant: 'error' });
        setLocalReviews([]);
        setTotalReviews(0);
        setTotalPages(0);
      }
      
    } catch (err) {
      console.error('Fetch reviews error:', err);
      const errorMsg = getErrorMessage(err);
      setLocalError(errorMsg);
      enqueueSnackbar(errorMsg, { variant: 'error' });
      setLocalReviews([]);
      setTotalReviews(0);
      setTotalPages(0);
    } finally {
      setLocalLoading(false);
    }
  };

  // Load all reviews on component mount
  useEffect(() => {
    fetchReviews({});
  }, [currentPage]);

  // Search reviews when debounced search filters change
  useEffect(() => {
    if (currentPage === 1) {
      fetchReviews(debouncedSearchFilters);
    } else {
      setCurrentPage(1);
    }
  }, [debouncedSearchFilters]);

  // Separate effect for page changes
  useEffect(() => {
    if (currentPage > 1) {
      fetchReviews(debouncedSearchFilters);
    }
  }, [currentPage]);

  // Handle search input changes
  const handleSearchChange = (field, value) => {
    setSearchFilters(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // Handle delete review - show confirmation modal
  const handleDeleteReview = (review) => {
    setReviewToDelete(review);
    setShowDeleteModal(true);
  };

  // Confirm delete review
  const confirmDeleteReview = async () => {
      
      if (!reviewToDelete) return;
      
      setIsDeleting(true);
      try {
          await dispatch(deleteAdminHospitalReview(reviewToDelete.id || reviewToDelete._id, enqueueSnackbar));
          console.log("ligigigi");
      // Refresh the review list after successful deletion
      fetchReviews({});
      setShowDeleteModal(false);
      setReviewToDelete(null);
    } catch (error) {
      console.error('Delete error:', error);
    } finally {
      setIsDeleting(false);
    }
  };

  // Cancel delete
  const cancelDelete = () => {
    setShowDeleteModal(false);
    setReviewToDelete(null);
  };

  // Clear all filters
  const clearAllFilters = () => {
    setSearchFilters({
      hospitalName: '',
      userName: '',
      rating: '',
      comments: ''
    });
  };

  // Check if any filter is active
  const hasActiveFilters = Object.values(searchFilters).some(value => value.trim() !== '');

  // Helper function to render star rating
  const renderStars = (rating) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <Star 
          key={i} 
          className={`w-3 h-3 ${i <= rating ? 'text-yellow-400 fill-current' : 'text-gray-300'}`} 
        />
      );
    }
    return stars;
  };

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
              <h1 className="text-2xl font-bold text-gray-900">병원 평가 관리 (Hospital Rating Management)</h1>
              <p className="text-gray-600">병원 평가 및 리뷰 관리 (Manage hospital ratings and reviews)</p>
            </div>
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
                  placeholder="병원 이름 검색... (Search by hospital name...)"
                  value={searchFilters.hospitalName}
                  onChange={(e) => handleSearchChange('hospitalName', e.target.value)}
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
                      평점 (Rating)
                    </label>
                    <select
                      value={searchFilters.rating}
                      onChange={(e) => handleSearchChange('rating', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value="">모든 평점 (All Ratings)</option>
                      <option value="5">5점 (5 Stars)</option>
                      <option value="4">4점 (4 Stars)</option>
                      <option value="3">3점 (3 Stars)</option>
                      <option value="2">2점 (2 Stars)</option>
                      <option value="1">1점 (1 Star)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">
                      댓글 (Comments)
                    </label>
                    <input
                      type="text"
                      placeholder="댓글 검색..."
                      value={searchFilters.comments}
                      onChange={(e) => handleSearchChange('comments', e.target.value)}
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
                    hospitalName: '병원명',
                    userName: '사용자명',
                    rating: '평점',
                    comments: '댓글'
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

          {/* Reviews Table */}
          <div className="bg-white rounded-lg shadow-sm border overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b">
                  <tr>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">번호 (#)</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">병원 (Hospital)</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">사용자 (User)</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">전체 평점 (Overall Rating)</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">세부 평점 (Detailed Ratings)</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">댓글 (Comments)</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">좋아요 (Likes)</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">작성일 (Created)</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">액션 (Actions)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {localReviews && localReviews.length > 0 ? (
                    localReviews.map((review, index) => (
                      <tr key={review._id || review.id || index} className="hover:bg-gray-50">
                        <td className="py-3 px-4 text-gray-900">{(currentPage - 1) * reviewsPerPage + index + 1}</td>
                        <td className="py-3 px-4">
                          <div className="flex items-center">
                            <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                              <Building2 className="w-4 h-4 text-blue-600" />
                            </div>
                            <span className="ml-3 text-gray-900">{review.hospital?.name || 'N/A'}</span>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center">
                            <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                              <User className="w-4 h-4 text-purple-600" />
                            </div>
                            <span className="ml-3 text-gray-900">{review.user?.username || 'N/A'}</span>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2">
                            <div className="flex">
                              {renderStars(review.overall || review.rating || 0)}
                            </div>
                            <span className="text-sm text-gray-600">
                              {review.overall || review.rating || 0}/5
                            </span>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="text-xs space-y-1">
                            {review.staffFriendliness && (
                              <div className="flex items-center gap-1">
                                <span className="text-gray-600">직원:</span>
                                <div className="flex">
                                  {renderStars(review.staffFriendliness)}
                                </div>
                              </div>
                            )}
                            {review.facilityClean && (
                              <div className="flex items-center gap-1">
                                <span className="text-gray-600">시설:</span>
                                <div className="flex">
                                  {renderStars(review.facilityClean)}
                                </div>
                              </div>
                            )}
                            {review.waitingTime && (
                              <div className="flex items-center gap-1">
                                <span className="text-gray-600">대기:</span>
                                <div className="flex">
                                  {renderStars(review.waitingTime)}
                                </div>
                              </div>
                            )}
                            {review.accessibility && (
                              <div className="flex items-center gap-1">
                                <span className="text-gray-600">접근성:</span>
                                <div className="flex">
                                  {renderStars(review.accessibility)}
                                </div>
                              </div>
                            )}
                            {review.appointmentEase && (
                              <div className="flex items-center gap-1">
                                <span className="text-gray-600">예약:</span>
                                <div className="flex">
                                  {renderStars(review.appointmentEase)}
                                </div>
                              </div>
                            )}
                            {review.emergencyResponse && (
                              <div className="flex items-center gap-1">
                                <span className="text-gray-600">응급:</span>
                                <div className="flex">
                                  {renderStars(review.emergencyResponse)}
                                </div>
                              </div>
                            )}
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="max-w-xs">
                            {review.comment ? (
                              <div className="text-sm text-gray-600 truncate" title={review.comment}>
                                {review.comment}
                              </div>
                            ) : (
                              <span className="text-gray-400">N/A</span>
                            )}
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-1">
                            <ThumbsUp className="w-4 h-4 text-blue-400" />
                            <span className="text-sm text-gray-600">
                              {review.likes?.length || 0}
                            </span>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-gray-600">
                          {review.createdAt ? 
                            new Date(review.createdAt).toLocaleDateString('ko-KR') : 'N/A'
                          }
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2">
                            <button 
                              onClick={() => handleEditReview(review)}
                              className="cursor-pointer p-1 text-blue-600 hover:bg-blue-100 rounded transition-colors"
                              title="수정 (Edit)"
                              disabled={localLoading}
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                            <button 
                              onClick={() => handleDeleteReview(review)}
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
                              '검색 결과가 없습니다 (No reviews found)' : 
                              '리뷰 목록을 불러오는 중... (Loading reviews...)'
                        }
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Pagination */}
          {localReviews && localReviews.length > 0 && !localError && (
            <div className="mt-6 flex items-center justify-between">
              <p className="text-sm text-gray-600">
                총 {totalReviews}개 중 {(currentPage - 1) * reviewsPerPage + 1}-{Math.min(currentPage * reviewsPerPage, totalReviews)}개 표시 중 
                (Showing {(currentPage - 1) * reviewsPerPage + 1}-{Math.min(currentPage * reviewsPerPage, totalReviews)} of {totalReviews} reviews)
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
      
      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center">
                <AlertTriangle className="w-6 h-6 text-red-600 mr-2" />
                <h3 className="text-lg font-semibold text-gray-900">
                  리뷰 삭제 확인 (Confirm Delete Review)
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
                정말로 이 리뷰를 삭제하시겠습니까? (Are you sure you want to delete this review?)
              </p>
              {reviewToDelete && (
                <div className="bg-gray-50 p-3 rounded-lg">
                  <p className="font-medium text-gray-900">
                    병원: {reviewToDelete.hospital?.name || 'N/A'}
                  </p>
                  <p className="text-sm text-gray-600">
                    사용자: {reviewToDelete.user?.username || 'N/A'}
                  </p>
                  <p className="text-sm text-gray-600">
                    평점: {reviewToDelete.overall || reviewToDelete.rating || 0}/5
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
                onClick={confirmDeleteReview}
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

export default AdminDashboardHospitalRating;