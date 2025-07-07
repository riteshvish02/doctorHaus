import React, { useEffect, useState, useCallback } from "react";
import {
  Search,
  Edit,
  Trash2,
  Star,
  MapPin,
  Building,
  Clock,
  Plus,
  Filter,
  X,
  AlertTriangle,
  Phone,
  Users,
} from "lucide-react";
import { useSnackbar } from "notistack";
import Sidebar from "../Sidebar";
import { useDispatch, useSelector } from "react-redux";
import axios from "../../../utils/Axios";
import { Link, useNavigate } from "react-router-dom";
import { deleteAdminHospital,verifyeAdminHospital } from "../../../store/actions/hospitalaction";

// Search states
const AdminDashboardHospital = () => {
  const [searchFilters, setSearchFilters] = useState({
    hospitalName: "",
    hospitalType: "",
    userName: "",
    specialty: "",
  });
  const [debouncedSearchFilters, setDebouncedSearchFilters] = useState({
    hospitalName: "",
    hospitalType: "",
    userName: "",
    specialty: "",
  });
  const [showFilters, setShowFilters] = useState(false);

  // Other states
  const [currentPage, setCurrentPage] = useState(1);
  const [localHospitals, setLocalHospitals] = useState([]);
  const [localLoading, setLocalLoading] = useState(false);
  const [localError, setLocalError] = useState(null);
  const [totalHospitals, setTotalHospitals] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [hospitalsPerPage] = useState(10);
  //delete
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [hospitaltoDelete, setHospitaltoDelete] = useState(null);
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
    if (typeof error === "string") {
      return error;
    }
    return "An unexpected error occurred";
  };

  // Handle edit hospital
  const handleEditHospital = (hospital) => {
    navigate(`/admin/dashboard/hospital/edit/${hospital._id}`);
  };

  // Debounce search filters
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchFilters(searchFilters);
    }, 500);

    return () => clearTimeout(timer);
  }, [searchFilters]);

  // Fetch hospitals function
  const fetchHospitals = async (filters = {}) => {
    setLocalLoading(true);
    setLocalError(null);

    try {
      const token = localStorage.getItem("userToken");

      if (!token) {
        const errorMsg = "Please login to continue";
        setLocalError(errorMsg);
        enqueueSnackbar(errorMsg, { variant: "error" });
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
      if (filters.hospitalType && filters.hospitalType.trim()) {
        searchQuery.hospitalType = filters.hospitalType.trim();
      }
      if (filters.userName && filters.userName.trim()) {
        searchQuery.userName = filters.userName.trim();
      }
      if (filters.specialty && filters.specialty.trim()) {
        searchQuery.specialty = filters.specialty.trim();
      }

      const { data } = await axios.get("/api/v1/hospitals/getAdminHospitals", {
        params: searchQuery,
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (data.SuccessResponse && data.SuccessResponse.success) {
        const responseData = data.SuccessResponse.data;
        console.log(responseData);

        setLocalHospitals(responseData.hospitals || []);
        setTotalHospitals(
          responseData.totalItems ||
            responseData.totalHospitals ||
            responseData.total ||
            0
        );
        setTotalPages(
          responseData.totalPages ||
            Math.ceil(
              (responseData.totalItems ||
                responseData.totalHospitals ||
                responseData.total ||
                0) / hospitalsPerPage
            )
        );

        setLocalError(null);
      } else if (data.ErrorResponse) {
        const errorMsg =
          data.ErrorResponse.message || "Failed to fetch hospitals";
        setLocalError(errorMsg);
        enqueueSnackbar(errorMsg, { variant: "error" });
        setLocalHospitals([]);
        setTotalHospitals(0);
        setTotalPages(0);
      } else {
        const errorMsg = "Unexpected response format";
        setLocalError(errorMsg);
        enqueueSnackbar(errorMsg, { variant: "error" });
        setLocalHospitals([]);
        setTotalHospitals(0);
        setTotalPages(0);
      }
    } catch (err) {
      console.error("Fetch hospitals error:", err);
      const errorMsg = getErrorMessage(err);
      setLocalError(errorMsg);
      enqueueSnackbar(errorMsg, { variant: "error" });
      setLocalHospitals([]);
      setTotalHospitals(0);
      setTotalPages(0);
    } finally {
      setLocalLoading(false);
    }
  };

  // Load all hospitals on component mount
  useEffect(() => {
    fetchHospitals({});
  }, [currentPage]);

  // Search hospitals when debounced search filters change
  useEffect(() => {
    if (currentPage === 1) {
      fetchHospitals(debouncedSearchFilters);
    } else {
      setCurrentPage(1);
    }
  }, [debouncedSearchFilters]);

  // Separate effect for page changes
  useEffect(() => {
    if (currentPage > 1) {
      fetchHospitals(debouncedSearchFilters);
    }
  }, [currentPage]);

  // Handle search input changes
  const handleSearchChange = (field, value) => {
    setSearchFilters((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  // Handle delete hospital - show confirmation modal
  const handleDeleteHospital = (hospital) => {
    setHospitaltoDelete(hospital);
    setShowDeleteModal(true);
  };
  const handleVerifyHospital = async (hospital)=>{
    await dispatch(verifyeAdminHospital(hospital._id,enqueueSnackbar))
    fetchHospitals({});
  }

  // Confirm delete hospital
  const confirmDeleteHospital = async () => {
    if (!hospitaltoDelete) return;

    setIsDeleting(true);
    try {
      await dispatch(
        deleteAdminHospital(
          hospitaltoDelete.id || hospitaltoDelete._id,
          enqueueSnackbar
        )
      );
      // Refresh the hospital list after successful deletion
      fetchHospitals({});
      setShowDeleteModal(false);
      setHospitaltoDelete(null);
    } catch (error) {
      console.error("Delete error:", error);
    } finally {
      setIsDeleting(false);
    }
  };

  // Cancel delete
  const cancelDelete = () => {
    setShowDeleteModal(false);
    setHospitaltoDelete(null);
  };

  // Clear all filters
  const clearAllFilters = () => {
    setSearchFilters({
      hospitalName: "",
      hospitalType: "",
      userName: "",
      specialty: "",
    });
  };

  // Check if any filter is active
  const hasActiveFilters = Object.values(searchFilters).some(
    (value) => value.trim() !== ""
  );

  // Get hospital type display name
  const getHospitalTypeDisplay = (type) => {
    const typeMap = {
      general: "종합병원 (General)",
      university: "대학병원 (University)",
      "local clinic": "지역의원 (Local Clinic)",
      "traditional korean medicine clinic":
        "한방병원 (Traditional Korean Medicine)",
    };
    return typeMap[type] || type;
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
              <h1 className="text-2xl font-bold text-gray-900">
                병원 관리 (Hospital Management)
              </h1>
              <p className="text-gray-600">
                병원 계정 관리 및 모니터링 (Manage and monitor hospital
                accounts)
              </p>
            </div>
            <Link
              to={`/admin/dashboard/hospital/add`}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              병원 추가 (Add Hospital)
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
                  placeholder="병원명 검색... (Search by hospital name...)"
                  value={searchFilters.hospitalName}
                  onChange={(e) =>
                    handleSearchChange("hospitalName", e.target.value)
                  }
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <button
                onClick={() => setShowFilters(!showFilters)}
                className={`px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center gap-2 ${
                  showFilters ? "bg-gray-50" : ""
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
                <div className="text-sm text-gray-500">
                  검색 중... (Searching...)
                </div>
              )}
            </div>

            {/* Advanced Filters */}
            {showFilters && (
              <div className="bg-white p-4 rounded-lg border border-gray-200">
                <h3 className="text-sm font-medium text-gray-700 mb-3">
                  고급 검색 필터 (Advanced Search Filters)
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">
                      병원 유형 (Hospital Type)
                    </label>
                    <select
                      value={searchFilters.hospitalType}
                      onChange={(e) =>
                        handleSearchChange("hospitalType", e.target.value)
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value="">모든 유형 (All Types)</option>
                      <option value="general">종합병원 (General)</option>
                      <option value="university">대학병원 (University)</option>
                      <option value="local clinic">
                        지역의원 (Local Clinic)
                      </option>
                      <option value="traditional korean medicine clinic">
                        한방병원 (Traditional Korean Medicine)
                      </option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">
                      사용자명 (User Name)
                    </label>
                    <input
                      type="text"
                      placeholder="사용자명 검색..."
                      value={searchFilters.userName}
                      onChange={(e) =>
                        handleSearchChange("userName", e.target.value)
                      }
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
                      onChange={(e) =>
                        handleSearchChange("specialty", e.target.value)
                      }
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
                    hospitalName: "병원명",
                    hospitalType: "병원유형",
                    userName: "사용자명",
                    specialty: "전문분야",
                  };

                  return (
                    <span
                      key={key}
                      className="inline-flex items-center gap-1 px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs"
                    >
                      {labels[key]}:{" "}
                      {key === "hospitalType"
                        ? getHospitalTypeDisplay(value)
                        : value}
                      <button
                        onClick={() => handleSearchChange(key, "")}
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

          {/* Hospitals Table */}
          <div className="bg-white rounded-lg shadow-sm border overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b">
                  <tr>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">
                      번호 (#)
                    </th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">
                      병원명 (Name)
                    </th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">
                      병원유형 (Type)
                    </th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">
                      전문분야 (Specialties)
                    </th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">
                      사용자 (User)
                    </th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">
                      전화번호 (Phone)
                    </th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">
                      평점 (Rating)
                    </th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">
                      의사수 (Doctors)
                    </th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">
                      응급의료 (Urgent Care)
                    </th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">
                      인증 (Verified)
                    </th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">
                      액션 (Actions)
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {localHospitals && localHospitals.length > 0 ? (
                    localHospitals.map((hospital, index) => (
                      <tr
                        key={hospital._id || hospital.id || index}
                        className="hover:bg-gray-50"
                      >
                        <td className="py-3 px-4 text-gray-900">
                          {(currentPage - 1) * hospitalsPerPage + index + 1}
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center">
                            <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                              <Building className="w-4 h-4 text-blue-600" />
                            </div>
                            <div className="ml-3">
                              <span className="text-gray-900 font-medium">
                                {hospital.name || "N/A"}
                              </span>
                              {hospital.address && (
                                <div className="text-xs text-gray-500 flex items-center gap-1">
                                  <MapPin className="w-3 h-3" />
                                  {hospital.address}
                                </div>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-gray-600">
                          <span className="inline-block bg-purple-100 text-purple-800 px-2 py-1 rounded-full text-xs">
                            {getHospitalTypeDisplay(hospital.hospitalType)}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-gray-600">
                          <div className="flex flex-wrap gap-1">
                            {hospital.specialties &&
                            hospital.specialties.length > 0 ? (
                              hospital.specialties
                                .slice(0, 2)
                                .map((spec, idx) => (
                                  <span
                                    key={idx}
                                    className="inline-block bg-green-100 text-green-800 px-2 py-1 rounded-full text-xs"
                                  >
                                    {spec}
                                  </span>
                                ))
                            ) : (
                              <span className="text-gray-400">N/A</span>
                            )}
                            {hospital.specialties &&
                              hospital.specialties.length > 2 && (
                                <span className="text-xs text-gray-500">
                                  +{hospital.specialties.length - 2} more
                                </span>
                              )}
                          </div>
                        </td>
                        <td className="py-3 px-4 text-gray-600">
                          <span>
                            {hospital.user?.username ||
                              hospital.userInfo?.username ||
                              "N/A"}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-gray-600">
                          <div className="flex items-center gap-1">
                            <Phone className="w-4 h-4 text-gray-400" />
                            <span>{hospital.phone || "N/A"}</span>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-gray-600">
                          <div className="flex items-center gap-1">
                            <Star className="w-4 h-4 text-yellow-400 fill-current" />
                            <span>
                              {hospital.rating
                                ? hospital.rating.toFixed(1)
                                : "0.0"}
                            </span>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-gray-600">
                          <div className="flex items-center gap-1">
                            <Users className="w-4 h-4 text-gray-400" />
                            <span>{hospital.doctors?.length || 0}</span>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-1">
                            <Clock className="w-4 h-4 text-gray-400" />
                            <span
                              className={`px-2 py-1 rounded-full text-xs ${
                                hospital.providesUrgentCare
                                  ? "bg-green-100 text-green-800"
                                  : "bg-gray-100 text-gray-800"
                              }`}
                            >
                              {hospital.providesUrgentCare
                                ? "가능 (Available)"
                                : "불가능 (Not Available)"}
                            </span>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`px-2 py-1 rounded-full text-xs ${
                              hospital.isVerified
                                ? "bg-green-100 text-green-800"
                                : "bg-red-100 text-red-800"
                            }`}
                          >
                            {hospital.isVerified
                              ? "인증됨 (Verified)"
                              : "미인증 (Not Verified)"}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => handleEditHospital(hospital)}
                              className="cursor-pointer p-1 text-blue-600 hover:bg-blue-100 rounded transition-colors"
                              title="수정 (Edit)"
                              disabled={localLoading}
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteHospital(hospital)}
                              className="cursor-pointer p-1 text-red-600 hover:bg-red-100 rounded transition-colors"
                              title="삭제 (Delete)"
                              disabled={localLoading}
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleVerifyHospital(hospital)}
                              className={`cursor-pointer p-1 rounded transition-colors ${
                                hospital.isVerified
                                  ? "text-gray-400 hover:bg-gray-100"
                                  : "text-green-600 hover:bg-green-100"
                              }`}
                              title={
                                hospital.isVerified
                                  ? "인증 취소 (Unverify)"
                                  : "인증 (Verify)"
                              }
                              disabled={localLoading}
                            >
                              {hospital.isVerified ? (
                                <X className="w-4 h-4" />
                              ) : (
                                <svg
                                  className="w-4 h-4"
                                  fill="none"
                                  stroke="currentColor"
                                  viewBox="0 0 24 24"
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth="2"
                                    d="M5 13l4 4L19 7"
                                  />
                                </svg>
                              )}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td
                        colSpan="11"
                        className="py-8 px-4 text-center text-gray-500"
                      >
                        {localLoading
                          ? "검색 중... (Searching...)"
                          : localError
                          ? "오류가 발생했습니다 (An error occurred)"
                          : hasActiveFilters
                          ? "검색 결과가 없습니다 (No hospitals found)"
                          : "병원 목록을 불러오는 중... (Loading hospitals...)"}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Pagination */}
          {localHospitals && localHospitals.length > 0 && !localError && (
            <div className="mt-6 flex items-center justify-between">
              <p className="text-sm text-gray-600">
                총 {totalHospitals}개 중{" "}
                {(currentPage - 1) * hospitalsPerPage + 1}-
                {Math.min(currentPage * hospitalsPerPage, totalHospitals)}개
                표시 중 (Showing {(currentPage - 1) * hospitalsPerPage + 1}-
                {Math.min(currentPage * hospitalsPerPage, totalHospitals)} of{" "}
                {totalHospitals} hospitals)
              </p>
              <div className="flex items-center gap-2">
                <button
                  onClick={() =>
                    setCurrentPage((prev) => Math.max(prev - 1, 1))
                  }
                  disabled={currentPage === 1 || localLoading}
                  className="px-3 py-1 border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  이전 (Previous)
                </button>
                <span className="px-3 py-1 bg-blue-600 text-white rounded">
                  {currentPage}
                </span>
                <span className="px-2 py-1 text-gray-600">of {totalPages}</span>
                <button
                  onClick={() => setCurrentPage((prev) => prev + 1)}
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
                  병원 삭제 확인 (Confirm Delete Hospital)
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
                정말로 이 병원을 삭제하시겠습니까? (Are you sure you want to
                delete this hospital?)
              </p>
              {hospitaltoDelete && (
                <div className="bg-gray-50 p-3 rounded-lg">
                  <p className="font-medium text-gray-900">
                    {hospitaltoDelete.name || "N/A"}
                  </p>
                  <p className="text-sm text-gray-600">
                    {hospitaltoDelete.hospitalType
                      ? getHospitalTypeDisplay(hospitaltoDelete.hospitalType)
                      : "N/A"}
                  </p>
                  {hospitaltoDelete.address && (
                    <p className="text-sm text-gray-600">
                      {hospitaltoDelete.address}
                    </p>
                  )}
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
                onClick={confirmDeleteHospital}
                disabled={isDeleting}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
              >
                {isDeleting ? (
                  <>
                    <svg
                      className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      ></circle>
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      ></path>
                    </svg>
                    삭제 중... (Deleting...)
                  </>
                ) : (
                  "삭제 (Delete)"
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboardHospital;
