import React, { useEffect, useState } from 'react';
import { useForm, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Stethoscope, User, Calendar, GraduationCap, Plus, X, Award, UserCheck, Clock, Mail, Phone } from 'lucide-react';
import { clsx } from 'clsx';
import { doctorSchema } from '../lib/Validation';
import { FormInput, FormToggle } from '../lib/FormInput';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { createDoctor } from "../store/actions/doctoraction"
import { useSnackbar } from 'notistack';
export default function AddDoctor() {
  const [specialtyInput, setSpecialtyInput] = useState('');
  const [certificationInput, setCertificationInput] = useState('');
  const { enqueueSnackbar } = useSnackbar();
  const { error, doctor } = useSelector((state) => state.Doctor);
  const dispatch = useDispatch();
  const navigate = useNavigate()
  const methods = useForm({
    resolver: zodResolver(doctorSchema),
    defaultValues: {
      languages: [],
      certifications: [],
      specialties: []
    }
  });

  const { formState: { errors } } = methods;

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

  const addCertification = (e) => {
    e.preventDefault();
    if (certificationInput.trim()) {
      const current = methods.getValues('certifications') || [];
      methods.setValue('certifications', [...current, certificationInput.trim()]);
      setCertificationInput('');
    }
  };

  const removeCertification = (index) => {
    const current = methods.getValues('certifications');
    methods.setValue('certifications', current.filter((_, i) => i !== index));
  };


  const specialties = methods.watch('specialties') || [];
  const certifications = methods.watch('certifications') || [];

  const onSubmit = (data) => {
    console.log(data);
    // Handle form submission
    dispatch(createDoctor(data, navigate, enqueueSnackbar));
  };
  useEffect(() => {
    if (error) {
      enqueueSnackbar(error, { variant: 'error' });
    }
  }, [error])
  return (
    <div className="min-h-screen inset-0 bg-gradient-to-r from-gray-200/20 to-purple-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-8">
          <div className="inline-flex p-4 bg-blue-100 rounded-full mb-4">
            <Stethoscope className="h-12 w-12 text-indigo-700" />
          </div>
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Doctor Registration / 의사 등록</h2>
          <p className="text-gray-600">Join DoctorHaus and connect with patients / DoctorHaus에서 환자들과 만나보세요</p>
        </div>

        <div className="bg-white/70 backdrop-blur-lg p-8 rounded-2xl shadow-xl">
          <FormProvider {...methods}>
            <form onSubmit={methods.handleSubmit(onSubmit)} className="space-y-6">

              <FormInput
                label="Name / 이름"
                name="name"
                placeholder="John Doe / 홍길동"
                icon={<User size={20} />}
              />
              <FormInput
                label="Hospital Name / 병원 이름"
                name="hospital"
                placeholder="e.g., Seoul Medical Center / 예: 서울의료원"
                icon={<Stethoscope size={20} />}
              />
              <FormInput
                label="Availability / 이용 가능 시간"
                name="availability"
                placeholder="Mon-Fri 9:00-18:00 / 월-금 9:00-18:00"
                icon={<Clock size={20} />}
              />
              <FormInput
                label="Country / 국가"
                name="country"
                placeholder="e.g., South Korea / 예: 대한민국"
                icon={<Award size={20} />}
              />

              <FormInput
                label="State / 주/도"
                name="state"
                placeholder="e.g., Seoul / 예: 서울"
                icon={<Award size={20} />}
              />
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
                      <button type="button" onClick={() => removeSpecialty(index)} className="ml-2 p-2 rounded-full text-indigo-600 hover:text-indigo-800">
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

              {/* Certifications */}
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">Certifications / 자격증</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={certificationInput}
                    onChange={(e) => setCertificationInput(e.target.value)}
                    placeholder="Add a certification / 자격증 추가"
                    className={clsx(
                      "w-full bg-gray-50 border-2 transition-all duration-200",
                      "rounded-xl py-3 px-4 appearance-none",
                      "focus:ring-4 focus:ring-blue-100 focus:border-blue-500 focus:bg-white",
                      errors.certifications ? "border-red-300 focus:border-red-500 focus:ring-red-100" : "border-gray-200 hover:border-gray-300"
                    )}
                  />
                  <button
                    onClick={addCertification}
                    className="inline-flex cursor-pointer items-center px-4 py-2 border border-transparent text-sm font-medium rounded-lg shadow-sm text-white bg-indigo-600 hover:bg-indigo-700"
                  >
                    <Plus size={20} />
                  </button>
                </div>
                <div className="mt-2 flex flex-wrap gap-2">
                  {certifications.map((cert, index) => (
                    <div key={index} className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
                      {cert}
                      <button type="button" onClick={() => removeCertification(index)} className="ml-2 p-2 rounded-full text-blue-600 hover:text-blue-800">
                        <X size={14} />
                      </button>
                    </div>
                  ))}
                </div>
                {errors.certifications && (
                  <p className="mt-2 text-sm text-red-600 flex items-center">
                    <span className="mr-1">⚠️</span> {errors.certifications.message}
                  </p>
                )}
              </div>

              <FormInput
                label="Experience (years) / 경력 (년)"
                name="experience"
                type="number"
                min="0"
                icon={<Calendar size={20} />}
              />
              <FormInput
                label="Patients Handled / 진료 환자 수"
                name="patientsHandled"
                type="number"
                min="0"
                placeholder="Enter number of patients / 환자 수 입력"
                icon={<UserCheck size={20} />}
              />

              <FormInput
                label="Education / 학력"
                name="education"
                placeholder="e.g., Seoul National University Medical School / 예: 서울대학교 의과대학"
                icon={<GraduationCap size={20} />}
              />
              <FormInput
                label="Email / 이메일"
                name="email"
                placeholder="contact@example.com / contact@example.com"
                icon={<Mail size={20} />}
              />
              <FormInput
                label="Phone Number / 전화번호"
                name="phone"
                placeholder="02-1234-5678"
                icon={<Phone size={20} />}
              />
              <FormToggle
                label="Available for urgent care / 응급 진료 가능"
                name="providesUrgentCare"
              />

              <button
                type="submit"
                className="w-full bg-gradient-to-r from-indigo-300 to-blue-500 text-white py-3 px-4 rounded-xl font-medium hover:from-blue-700 hover:to-indigo-700 transition duration-200 shadow-lg shadow-blue-500/30"
              >
                Register / 등록하기
              </button>
            </form>
          </FormProvider>
        </div>
      </div>
    </div>
  );
}
