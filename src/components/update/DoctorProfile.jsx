import React, { useEffect, useState } from 'react';
import { User, MapPin, Phone, Star, Stethoscope, Clock, AlertCircle } from 'lucide-react';
import { fetchDoctors, clearDocError, clearDocMessage } from "../../store/actions/doctoraction";
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';

function DoctorProfile() {
  const [doctors, setDoctors] = useState([]);
  const navigate = useNavigate();
  const doctor = useSelector((state) => state.Doctor);
  const dispatch = useDispatch();

  const handleEdit = (id) => {
    navigate(`/edit-doctor/${id}`);
  };

  useEffect(() => {
    dispatch(fetchDoctors());
    setDoctors(doctor.doctors);
  }, [dispatch, doctor.doctors.length]);

  // Specialty translations
  const getSpecialtyTranslation = (specialty) => {
    const translations = {
      'cardiology': '심장학',
      'pediatrics': '소아과',
      'orthopedics': '정형외과',
      'neurology': '신경학',
      'dermatology': '피부과',
      'oncology': '종양학',
      'psychiatry': '정신의학',
      'general practice': '일반의학'
    };
    
    return translations[specialty.toLowerCase()] || specialty;
  };

  const getSpecialtyColor = (specialty) => {
    const colors = {
      'cardiology': 'bg-red-100 text-red-800',
      'pediatrics': 'bg-blue-100 text-blue-800',
      'orthopedics': 'bg-green-100 text-green-800',
      'neurology': 'bg-purple-100 text-purple-800',
      'dermatology': 'bg-yellow-100 text-yellow-800',
      'oncology': 'bg-pink-100 text-pink-800',
      'psychiatry': 'bg-indigo-100 text-indigo-800',
      'general practice': 'bg-teal-100 text-teal-800'
    };
    
    // If the specialty doesn't match any in our mapping, return a default color
    return colors[specialty.toLowerCase()] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">의사 디렉토리 (Doctors Directory)</h1>
        {doctors.length > 0 ? (
          <div>
            {doctors.map(doctor => (
              <div key={doctor._id} className="bg-white mt-3 w-full rounded-lg shadow-md p-6">
                <>
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h2 className="text-xl font-semibold text-gray-900">Dr. {doctor.name}</h2>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {doctor.specialty.map((spec, index) => (
                          <span key={index} className={`inline-flex capitalize items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getSpecialtyColor(spec)}`}>
                            {getSpecialtyTranslation(spec)} ({spec})
                          </span>
                        ))}
                      </div>
                    </div>
                    {doctor.hospital && doctor.hospital.isVerified && (
                      <span className="bg-blue-50 text-blue-700 text-xs px-2 py-1 rounded-full">인증된 병원 (Verified Hospital)</span>
                    )}
                  </div>
                  
                  <div className="space-y-3 mb-4">
                    {doctor.hospital && (
                      <div className="flex items-center text-gray-600">
                        <MapPin className="h-5 w-5 mr-2" />
                        <span className="flex flex-col">
                          <span className="text-xs text-gray-500">소속 병원 (Hospital)</span>
                          <span>{doctor.hospital.name}</span>
                        </span>
                      </div>
                    )}
                    <div className="flex items-center text-gray-600">
                      <Stethoscope className="h-5 w-5 mr-2" />
                      <span className="flex flex-col">
                        <span className="text-xs text-gray-500">전문 분야 (Specialty)</span>
                        <span>{doctor.specialty.map(spec => `${getSpecialtyTranslation(spec)} (${spec})`).join(', ')}</span>
                      </span>
                    </div>
                    <div className="flex items-center text-gray-600">
                      <Star className="h-5 w-5 mr-2 text-yellow-400" />
                      <span className="flex flex-col">
                        <span className="text-xs text-gray-500">평점 (Rating)</span>
                        <span>{doctor.rating} / 5.0</span>
                      </span>
                    </div>
                    {doctor.providesUrgentCare && (
                      <div className="flex items-center text-red-600">
                        <AlertCircle className="h-5 w-5 mr-2" />
                        <span className="flex flex-col">
                          <span className="text-xs text-red-500">응급 의료 제공 (Provides Urgent Care)</span>
                          <span>응급 치료 가능</span>
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="flex justify-between items-center mt-4 pt-4 border-t border-gray-200">
                    <button
                      onClick={() => handleEdit(doctor._id)}
                      className="px-4 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200"
                    >
                      업데이트 (Update)
                    </button>
                  </div>
                </>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center text-center mt-20">
            <h2 className="text-xl font-semibold text-gray-700">등록된 의사가 없습니다 (No Doctors Added Yet)</h2>
            <p className="text-gray-500 mt-2">
              의사를 추가하면 여기에 표시됩니다. (Please add doctors to see them listed here.)
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default DoctorProfile;