import React, { useEffect, useState } from 'react';
import { useForm, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Stethoscope, User, Building2, Plus, X } from 'lucide-react';
import { clsx } from 'clsx';
import { doctorSchema } from '../../lib/Validation';
import { FormInput, FormToggle } from '../../lib/FormInput';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import { updateDoctor, fetchSingleDoctor, clearDocError, clearDocMessage } from "../../store/actions/doctoraction";
import { searchHospitals, clearHospitals } from '../../store/actions/hospitalaction';
import { useSnackbar } from 'notistack';
import Nav from '../Nav';

export default function EditDoctor() {
  const { doctorId } = useParams();
  const [specialtyInput, setSpecialtyInput] = useState('');
  const [hospitalSearch, setHospitalSearch] = useState('');
  const [selectedHospital, setSelectedHospital] = useState(null);
  const [showHospitalResults, setShowHospitalResults] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const [loading, setLoading] = useState(true);
  
  const { enqueueSnackbar } = useSnackbar();
  const { error, message, doctor } = useSelector((state) => state.Doctor);
  const { hospitals } = useSelector((state) => state.Hospital);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  
  const methods = useForm({
    resolver: zodResolver(doctorSchema),
    defaultValues: {
      name: "",
      hospital: "", // This will store the hospital ID
      hospitalAddress: "", // For display purposes only
      languages: [],
      specialties: [],
      providesUrgentCare: false
    }
  });

  const { formState: { errors }, setError, clearErrors } = methods;

  // Fetch doctor data
  useEffect(() => {
    dispatch(fetchSingleDoctor(doctorId))
      .then(() => setLoading(false))
      .catch(() => {
        enqueueSnackbar('Failed to load doctor data', { variant: 'error' });
        navigate('/');
      });
  }, [doctorId, dispatch, enqueueSnackbar, navigate]);

  // Set form values when doctor data is loaded
  useEffect(() => {
    if (doctor && !loading) {
      // Reset form with doctor data
      methods.reset({
        name: doctor.name || '',
        // Important: Set the hospital ID, not the name
        hospital: doctor.hospital && doctor.hospital._id ? doctor.hospital._id : '',
        hospitalAddress: doctor.hospital && doctor.hospital.address ? doctor.hospital.address : '',
        languages: doctor.languages || [],
        specialties: doctor.specialty || [],
        providesUrgentCare: doctor.providesUrgentCare || false
      });

      // If doctor has a hospital, set it as selected and update the search field
      if (doctor.hospital && typeof doctor.hospital === 'object') {
        setSelectedHospital(doctor.hospital);
        setHospitalSearch(doctor.hospital.name);
      }
    }
  }, [doctor, loading, methods]);

  // Handle hospital search
  useEffect(() => {
    if (hospitalSearch.trim() === "") {
      setShowHospitalResults(false);
      setSelectedHospital(null);
      methods.setValue('hospital', ''); // Clear hospital ID
      methods.setValue('hospitalAddress', '');
      dispatch(clearHospitals());
      return;
    }

    dispatch(searchHospitals({ name: hospitalSearch }));
  }, [hospitalSearch, dispatch, methods]);

  // Show hospital results
  useEffect(() => {
    if (hospitals && hospitals.length > 0) {
      setShowHospitalResults(true);
    } else {
      setShowHospitalResults(false);
    }
  }, [hospitals]);

  // Handle keyboard navigation for hospital dropdown
  const handleHospitalKeyDown = (e) => {
    if (!showHospitalResults && e.key !== "Escape") return;

    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        setSelectedIndex((prev) => (prev < hospitals.length - 1 ? prev + 1 : prev));
        break;
      case "ArrowUp":
        e.preventDefault();
        setSelectedIndex((prev) => (prev > 0 ? prev - 1 : prev));
        break;
      case "Enter":
        e.preventDefault();
        if (selectedIndex >= 0 && selectedIndex < hospitals.length) {
          selectHospital(hospitals[selectedIndex]);
        }
        break;
      case "Escape":
        e.preventDefault();
        setShowHospitalResults(false);
        break;
      default:
        break;
    }
  };

  const handleHospitalChange = (e) => {
    const value = e.target.value;
    setHospitalSearch(value);
    
    // When clearing the field
    if (value === "") {
      setSelectedHospital(null);
      methods.setValue('hospital', ''); // Clear hospital ID
      methods.setValue('hospitalAddress', '');
      // Trigger validation if the field is required
      methods.trigger('hospital');
    }
  };

  const selectHospital = (hospital) => {
    setSelectedHospital(hospital);
    setHospitalSearch(hospital.name);
    // Set the hospital ID in the form
    methods.setValue('hospital', hospital._id);
    methods.setValue('hospitalAddress', hospital.address);
    setShowHospitalResults(false);
    // Clear any validation errors for these fields
    clearErrors(['hospital', 'hospitalAddress']);
  };

  const addSpecialty = (e) => {
    e.preventDefault();
    if (specialtyInput.trim()) {
      const current = methods.getValues('specialties') || [];
      methods.setValue('specialties', [...current, specialtyInput.trim()]);
      setSpecialtyInput('');
    }
  };

  const removeSpecialty = (index) => {
    const current = methods.getValues('specialties');
    methods.setValue('specialties', current.filter((_, i) => i !== index));
  };

  const specialties = methods.watch('specialties') || [];

  const onSubmit = (data) => {
    console.log("Form submitted with data:", data);
    // Custom validation for hospital selection
    if (!data.hospital) {
      setError('hospital', {
        type: 'manual',
        message: 'Please select a hospital from the dropdown'
      });
      return;
    }
    
    // Log the hospital ID being sent
    console.log("Hospital ID being sent:", data.hospital);
    
    dispatch(updateDoctor(doctorId, data, navigate, enqueueSnackbar));
  };

  // Handle clicking outside to close dropdown
  const hospitalDropdownRef = React.useRef(null);
  
  useEffect(() => {
    function handleClickOutside(event) {
      if (hospitalDropdownRef.current && !hospitalDropdownRef.current.contains(event.target)) {
        setShowHospitalResults(false);
      }
    }
    
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  useEffect(() => {
    if (message) {
      dispatch(clearDocMessage());
    }
    if (error) {
      enqueueSnackbar(error, { variant: 'error' });
      dispatch(clearDocError());
    }
  }, [error, message, dispatch, enqueueSnackbar]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
      </div>
    );
  }

  return (
    <>
    <Nav/>
    <div className="min-h-screen pt-[18vh] inset-0 bg-gradient-to-r bg-white py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-8">
          <div className="inline-flex p-4 bg-blue-100 rounded-full mb-4">
            <Stethoscope className="h-12 w-12 text-indigo-700" />
          </div>
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Edit Doctor / 의사 정보 수정</h2>
          <p className="text-gray-600">Update doctor information / 의사 정보를 최신 상태로 유지하세요</p>
        </div>

        <div className="bg-white/70 border border-gray-300 backdrop-blur-lg p-8 rounded-2xl shadow-xl">
          <FormProvider {...methods}>
            <form onSubmit={methods.handleSubmit(onSubmit)} className="space-y-6">

              <FormInput
                label="Name / 이름"
                name="name"
                placeholder="John Doe / 홍길동"
                icon={<User size={20} />}
              />
              
              {/* Hospital Search with Dropdown */}
              <div className="space-y-2" ref={hospitalDropdownRef}>
                <label className="block text-sm font-medium text-gray-700">Hospital Name / 병원 이름 *</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Building2 className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    type="text"
                    value={hospitalSearch}
                    onChange={handleHospitalChange}
                    onKeyDown={handleHospitalKeyDown}
                    onFocus={() => {
                      if (hospitalSearch.trim() !== "" && hospitals?.length > 0) {
                        setShowHospitalResults(true);
                      }
                    }}
                    placeholder="Search hospital / 병원 검색"
                    className={clsx(
                      "w-full bg-gray-50 border-2 transition-all duration-200",
                      "rounded-xl py-3 pl-10 pr-4 appearance-none",
                      "focus:ring-4 focus:ring-blue-100 focus:border-blue-500 focus:bg-white",
                      errors.hospital ? "border-red-300 focus:border-red-500 focus:ring-red-100" : "border-gray-200 hover:border-gray-300"
                    )}
                  />
                  
                  {/* Hidden field for hospital ID */}
                  <input 
                    type="hidden" 
                    {...methods.register("hospital")}
                  />
                  
                  {showHospitalResults && hospitals && hospitals.length > 0 && (
                    <div className="absolute z-10 w-full mt-1 bg-white rounded-lg shadow-lg border border-gray-200 max-h-60 overflow-y-auto">
                      {hospitals.map((hospital, index) => (
                        <div
                          key={hospital._id}
                          className={`px-4 py-3 cursor-pointer border-b border-gray-100 ${
                            index === selectedIndex ? 'bg-blue-100' : 'hover:bg-gray-50'
                          }`}
                          onClick={() => selectHospital(hospital)}
                        >
                          <div className="flex gap-2">
                            <span className="flex items-center text-gray-700">
                              <Building2 size={16} />
                            </span>
                            <div className="flex flex-col">
                              <span className="font-medium">{hospital.name}</span>
                              <span className="text-sm text-gray-600">{hospital.address}</span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                {errors.hospital && (
                  <p className="mt-1 text-sm text-red-600">{errors.hospital.message}</p>
                )}
              </div>

              {/* Hospital Address Field */}
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">
                  Hospital Address / 병원 주소
                </label>
                <input
                  type="text"
                  className={clsx(
                    "w-full bg-gray-50 border-2 transition-all duration-200",
                    "rounded-xl py-3 px-4 appearance-none",
                    "focus:ring-4 focus:ring-blue-100 focus:border-blue-500 focus:bg-white",
                    errors.hospitalAddress ? "border-red-300" : "border-gray-200"
                  )}
                  {...methods.register("hospitalAddress")}
                  readOnly={selectedHospital !== null}
                  placeholder="Will be auto-filled when you select a hospital"
                />
                {errors.hospitalAddress && (
                  <p className="mt-1 text-sm text-red-600">{errors.hospitalAddress.message}</p>
                )}
              </div>

              {/* Specialties */}
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">Specialties / 전문 분야</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={specialtyInput}
                    onChange={(e) => setSpecialtyInput(e.target.value)}
                    placeholder="Add a specialty / 전문 분야 추가"
                    className={clsx(
                      "w-full bg-gray-50 border-2 transition-all duration-200",
                      "rounded-xl py-3 px-4 appearance-none",
                      "focus:ring-4 focus:ring-blue-100 focus:border-blue-500 focus:bg-white",
                      errors.specialties ? "border-red-300 focus:border-red-500 focus:ring-red-100" : "border-gray-200 hover:border-gray-300"
                    )}
                  />
                  <button
                    type="button"
                    onClick={addSpecialty}
                    className="inline-flex cursor-pointer items-center px-4 py-2 border border-transparent text-sm font-medium rounded-lg shadow-sm text-white bg-indigo-600 hover:bg-indigo-700"
                  >
                    <Plus size={20} />
                  </button>
                </div>
                <div className="mt-2 flex flex-wrap gap-2">
                  {specialties.map((specialty, index) => (
                    <div key={index} className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-indigo-100 text-indigo-800">
                      {specialty}
                      <button 
                        type="button" 
                        onClick={() => removeSpecialty(index)} 
                        className="ml-2 p-2 rounded-full text-indigo-600 hover:text-indigo-800"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  ))}
                </div>
                {errors.specialties && (
                  <p className="mt-2 text-sm text-red-600 flex items-center">
                    <span className="mr-1">⚠️</span> {errors.specialties.message}
                  </p>
                )}
              </div>

              <FormToggle
                label="Available for urgent care / 응급 진료 가능"
                name="providesUrgentCare"
              />

              <div className="flex space-x-4">
                <button
                  type="button"
                  onClick={() => navigate(-1)}
                  className="w-1/3 bg-gray-200 text-gray-800 py-3 px-4 rounded-xl font-medium hover:bg-gray-300 transition duration-200"
                >
                  Cancel / 취소
                </button>
                <button
                  type="submit"
                  className="w-2/3 bg-gradient-to-r from-indigo-300 to-blue-500 text-white py-3 px-4 rounded-xl font-medium hover:from-indigo-600 hover:to-blue-600 transition duration-200 shadow-lg shadow-blue-500/30"
                >
                  Update / 수정하기
                </button>
              </div>
            </form>
          </FormProvider>
        </div>
      </div>
    </div>
    </>
  );
}