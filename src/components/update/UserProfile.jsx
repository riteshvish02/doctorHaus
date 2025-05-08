import React, { useEffect, useState } from 'react';
import { User, Mail, GraduationCap, Eye, EyeOff, Trash2, AlertCircle } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { useSnackbar } from 'notistack';
import { clearUserError, userUpdate, deleteUserProfile, clearUserMessage } from '../../store/actions/useraction';

function UserProfile() {
  const { enqueueSnackbar } = useSnackbar();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, error, message } = useSelector((state) => state.User);

  const [isEditing, setIsEditing] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState(null);
  const [errors, setErrors] = useState({});
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  useEffect(() => {
    if (error && !message) {
      enqueueSnackbar(error, { variant: 'error' });
      dispatch(clearUserError());
    }
    if(!error && message) {
      enqueueSnackbar(message, { variant:'success' });
      dispatch(clearUserMessage());
    }
  }, [error, message, dispatch, enqueueSnackbar]);

  const startEdit = () => {
    setFormData({
      UserName: user.username || '',
      email: user.email || '',
      currentPassword: '',
      newPassword: ''
    });
    setIsEditing(true);
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.UserName.trim()) newErrors.UserName = '사용자 이름이 필요합니다 (User Name is required)';
    if (!formData.email.trim()) {
      newErrors.email = '이메일이 필요합니다 (Email is required)';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = '유효한 이메일을 입력해주세요 (Please enter a valid email)';
    }

    if (!formData.currentPassword.trim()) {
      newErrors.currentPassword = '현재 비밀번호가 필요합니다 (Current password is required)';
    } else if (formData.currentPassword.length < 5) {
      newErrors.currentPassword = '비밀번호는 최소 5자 이상이어야 합니다 (Password must be at least 5 characters)';
    }

    if (!formData.newPassword.trim()) {
      newErrors.newPassword = '새 비밀번호가 필요합니다 (New password is required)';
    } else if (formData.newPassword.length < 5) {
      newErrors.newPassword = '새 비밀번호는 최소 5자 이상이어야 합니다 (New password must be at least 5 characters)';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));

    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: undefined
      }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validateForm()) {
      dispatch(userUpdate(formData, user._id, navigate, enqueueSnackbar));
      setIsEditing(false);
    }
  };

  const handleDelete = () => {
    dispatch(deleteUserProfile(user._id, enqueueSnackbar));
    setShowDeleteModal(false);
  };

  const DeleteConfirmationModal = () => (
    <div className="fixed inset-0 bg-black/45 bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl p-4 sm:p-6 max-w-md w-full mx-2 sm:mx-4">
        <div className="flex items-center justify-center mb-4">
          <div className="bg-red-100 p-3 rounded-full">
            <AlertCircle className="w-5 h-5 sm:w-6 sm:h-6 text-red-600" />
          </div>
        </div>
        <h3 className="text-lg sm:text-xl font-semibold text-center mb-2">계정 삭제 (Delete Account)</h3>
        <p className="text-sm sm:text-base text-gray-600 text-center mb-4 sm:mb-6">
          정말로 계정을 삭제하시겠습니까? 이 작업은 취소할 수 없습니다.
          <br />
          <span className="text-xs sm:text-sm text-gray-500">(Are you sure you want to delete your account? This action cannot be undone.)</span>
        </p>
        <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center">
          <button
            onClick={() => setShowDeleteModal(false)}
            className="w-full px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
          >
            취소 (Cancel)
          </button>
          <button
            onClick={handleDelete}
            className="w-full px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
          >
            계정 삭제 (Delete Account)
          </button>
        </div>
      </div>
    </div>
  );

  if (!user) return null;

  return (
    <div className="bg-gray-50 p-3 sm:p-4 md:p-6 rounded-xl">
      {!isEditing ? (
        <div className="space-y-4 sm:space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-6">
            <div className="bg-white p-3 sm:p-4 rounded-lg shadow-sm">
              <div className="flex items-center gap-2 text-gray-600 mb-1 sm:mb-2">
                <User size={16} className="sm:w-5 sm:h-5" />
                <span className="text-xs sm:text-sm font-medium">이름 (Name)</span>
              </div>
              <div className="text-base sm:text-lg font-medium text-gray-900 break-words">{user.username}</div>
            </div>

            <div className="bg-white p-3 sm:p-4 rounded-lg shadow-sm">
              <div className="flex items-center gap-2 text-gray-600 mb-1 sm:mb-2">
                <Mail size={16} className="sm:w-5 sm:h-5" />
                <span className="text-xs sm:text-sm font-medium">이메일 (Email)</span>
              </div>
              <div className="text-base sm:text-lg font-medium text-gray-900 break-words">{user.email}</div>
            </div>

            <div className="bg-white p-3 sm:p-4 rounded-lg shadow-sm">
              <div className="flex items-center gap-2 text-gray-600 mb-1 sm:mb-2">
                <GraduationCap size={16} className="sm:w-5 sm:h-5" />
                <span className="text-xs sm:text-sm font-medium">비밀번호 (Password)</span>
              </div>
              <div className="text-base sm:text-lg font-medium text-gray-900">••••••••</div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 sm:justify-between">
            <button
              onClick={() => setShowDeleteModal(true)}
              className="flex items-center justify-center gap-2 px-4 py-2 bg-red-600 text-white text-sm rounded-lg hover:bg-red-700 transition-colors w-full sm:w-auto"
            >
              <Trash2 size={16} className="sm:w-5 sm:h-5" />
              <span>계정 삭제 (Delete Account)</span>
            </button>
            <button
              onClick={startEdit}
              className="flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors w-full sm:w-auto"
            >
              <User size={16} className="sm:w-5 sm:h-5" />
              <span>프로필 수정 (Edit Profile)</span>
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6">
            <div>
              <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1 sm:mb-2">사용자 이름 (User Name)</label>
              <input
                type="text"
                name="UserName"
                value={formData.UserName}
                onChange={handleChange}
                className={`w-full px-3 sm:px-4 py-2 text-sm sm:text-base rounded-lg border ${errors.UserName ? 'border-red-500' : 'border-gray-300'} focus:outline-none`}
              />
              {errors.UserName && <p className="text-xs sm:text-sm text-red-500 mt-1">{errors.UserName}</p>}
            </div>

            <div>
              <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1 sm:mb-2">이메일 (Email)</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className={`w-full px-3 sm:px-4 py-2 text-sm sm:text-base rounded-lg border ${errors.email ? 'border-red-500' : 'border-gray-300'} focus:outline-none`}
              />
              {errors.email && <p className="text-xs sm:text-sm text-red-500 mt-1">{errors.email}</p>}
            </div>

            <div>
              <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1 sm:mb-2">현재 비밀번호 (Current Password)</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="currentPassword"
                  autoComplete="new-password"
                  value={formData.currentPassword}
                  onChange={handleChange}
                  className={`w-full px-3 sm:px-4 py-2 text-sm sm:text-base rounded-lg border ${errors.currentPassword ? 'border-red-500' : 'border-gray-300'} focus:outline-none`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-2 sm:right-3 top-1/2 -translate-y-1/2"
                >
                  {showPassword ? <EyeOff size={16} className="sm:w-5 sm:h-5" /> : <Eye size={16} className="sm:w-5 sm:h-5" />}
                </button>
              </div>
              {errors.currentPassword && <p className="text-xs sm:text-sm text-red-500 mt-1">{errors.currentPassword}</p>}
            </div>

            <div>
              <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1 sm:mb-2">새 비밀번호 (New Password)</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="newPassword"
                  autoComplete="new-password"
                  value={formData.newPassword}
                  onChange={handleChange}
                  className={`w-full px-3 sm:px-4 py-2 text-sm sm:text-base rounded-lg border ${errors.newPassword ? 'border-red-500' : 'border-gray-300'} focus:outline-none`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-2 sm:right-3 top-1/2 -translate-y-1/2"
                >
                  {showPassword ? <EyeOff size={16} className="sm:w-5 sm:h-5" /> : <Eye size={16} className="sm:w-5 sm:h-5" />}
                </button>
              </div>
              {errors.newPassword && <p className="text-xs sm:text-sm text-red-500 mt-1">{errors.newPassword}</p>}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row-reverse gap-3 sm:gap-4">
            <button
              type="submit"
              className="w-full sm:w-auto px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700"
            >
              변경사항 저장 (Save Changes)
            </button>
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              className="w-full sm:w-auto px-4 py-2 text-gray-700 text-sm bg-gray-100 rounded-lg hover:bg-gray-200"
            >
              취소 (Cancel)
            </button>
          </div>
        </form>
      )}

      {showDeleteModal && <DeleteConfirmationModal />}
    </div>
  );
}

export default UserProfile;