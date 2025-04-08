import React, { useEffect, useState } from 'react';
import { User, Mail, GraduationCap, Eye, EyeOff, Trash2, AlertCircle } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { useSnackbar } from 'notistack';
import { clearUserError, userUpdate,deleteUserProfile,clearUserMessage } from '../../store/actions/useraction';

function UserProfile() {
  const { enqueueSnackbar } = useSnackbar();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, error,message} = useSelector((state) => state.User);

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
  }, [error,message]);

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

    if (!formData.UserName.trim()) newErrors.UserName = 'User Name is required';
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email';
    }

    if (!formData.currentPassword.trim()) {
      newErrors.currentPassword = 'Current password is required';
    } else if (formData.currentPassword.length < 5) {
      newErrors.currentPassword = 'Password must be at least 5 characters';
    }

    if (!formData.newPassword.trim()) {
      newErrors.newPassword = 'New password is required';
    } else if (formData.newPassword.length < 5) {
      newErrors.newPassword = 'New password must be at least 5 characters';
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

    // Handle the actual delete operation here
    dispatch(deleteUserProfile(user._id,enqueueSnackbar));
    setShowDeleteModal(false);
    // Add your delete logic here
    // dispatch(deleteUser(user._id, navigate));
  };

  const DeleteConfirmationModal = () => (
    <div className="fixed inset-0 bg-black/45 bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl p-6 max-w-md w-full mx-4">
        <div className="flex items-center justify-center mb-4">
          <div className="bg-red-100 p-3 rounded-full">
            <AlertCircle className="w-6 h-6 text-red-600" />
          </div>
        </div>
        <h3 className="text-xl font-semibold text-center mb-2">Delete Account</h3>
        <p className="text-gray-600 text-center mb-6">
          Are you sure you want to delete your account? This action cannot be undone.
        </p>
        <div className="flex gap-4 justify-center">
          <button
            onClick={() => setShowDeleteModal(false)}
            className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleDelete}
            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
          >
            Delete Account
          </button>
        </div>
      </div>
    </div>
  );

  if (!user) return null;

  return (
    <div className="bg-gray-50 p-6 rounded-xl">
      {!isEditing ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white p-4 rounded-lg shadow-sm">
              <div className="flex items-center gap-2 text-gray-600 mb-2">
                <User size={18} />
                <span className="text-sm font-medium">Name</span>
              </div>
              <div className="text-lg font-medium text-gray-900">{user.username}</div>
            </div>

            <div className="bg-white p-4 rounded-lg shadow-sm">
              <div className="flex items-center gap-2 text-gray-600 mb-2">
                <Mail size={18} />
                <span className="text-sm font-medium">Email</span>
              </div>
              <div className="text-lg font-medium text-gray-900">{user.email}</div>
            </div>

            <div className="bg-white p-4 rounded-lg shadow-sm">
              <div className="flex items-center gap-2 text-gray-600 mb-2">
                <GraduationCap size={18} />
                <span className="text-sm font-medium">Password</span>
              </div>
              <div className="text-lg font-medium text-gray-900">••••••••</div>
            </div>
          </div>

          <div className="flex justify-between">
            <button
              onClick={() => setShowDeleteModal(true)}
              className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
            >
              <Trash2 size={18} />
              <span>Delete Account</span>
            </button>
            <button
              onClick={startEdit}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <User size={18} />
              <span>Edit Profile</span>
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">User Name</label>
              <input
                type="text"
                name="UserName"
                value={formData.UserName}
                onChange={handleChange}
                className={`w-full px-4 py-2 rounded-lg border ${errors.UserName ? 'border-red-500' : 'border-gray-300'} focus:outline-none`}
              />
              {errors.UserName && <p className="text-sm text-red-500">{errors.UserName}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className={`w-full px-4 py-2 rounded-lg border ${errors.email ? 'border-red-500' : 'border-gray-300'} focus:outline-none`}
              />
              {errors.email && <p className="text-sm text-red-500">{errors.email}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Current Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="currentPassword"
                  autoComplete="new-password"
                  value={formData.currentPassword}
                  onChange={handleChange}
                  className={`w-full px-4 py-2 rounded-lg border ${errors.currentPassword ? 'border-red-500' : 'border-gray-300'} focus:outline-none`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {errors.currentPassword && <p className="text-sm text-red-500">{errors.currentPassword}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">New Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="newPassword"
                  autoComplete="new-password"
                  value={formData.newPassword}
                  onChange={handleChange}
                  className={`w-full px-4 py-2 rounded-lg border ${errors.newPassword ? 'border-red-500' : 'border-gray-300'} focus:outline-none`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {errors.newPassword && <p className="text-sm text-red-500">{errors.newPassword}</p>}
            </div>
          </div>

          <div className="flex justify-end gap-4">
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Save Changes
            </button>
          </div>
        </form>
      )}

      {showDeleteModal && <DeleteConfirmationModal />}
    </div>
  );
}

export default UserProfile;