import React, { useEffect } from 'react';
import { useForm, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Building2, Phone, MapPin, PhoneCall, Clock, Shield, Mail, Globe} from 'lucide-react';
import { hospitalSchema } from '../lib/Validation';
import { FormInput, FormCheckboxGroup, FormToggle } from '../lib/FormInput';
import { createHospital } from '../store/actions/hospitalaction';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { useSnackbar } from 'notistack';

const facilities = [
  { en: 'MRI', ko: 'MRI' },
  { en: 'CT Scan', ko: 'CT' },
  { en: 'X-ray', ko: 'X-ray' },
  { en: 'Ultrasound', ko: '초음파실' },
  { en: 'Emergency Room', ko: '응급실' },
  { en: 'ICU', ko: '중환자실' },
  { en: 'Operating Room', ko: '수술실' },
  { en: 'Laboratory', ko: '검사실' },
  { en: 'Rehabilitation', ko: '재활치료실' },
  { en: 'Pharmacy', ko: '약국' },
  { en: 'Parking', ko: '주차장' },
  { en: 'Blood Bank', ko: '혈액은행' },
  { en: 'Dialysis Center', ko: '투석실' },
  { en: 'Radiology', ko: '영상의학과' },
  { en: 'Endoscopy Unit', ko: '내시경실' },
  { en: 'Chemotherapy Room', ko: '항암치료실' },
  { en: 'Maternity Ward', ko: '산부인과 병동' },
  { en: 'Neonatal ICU (NICU)', ko: '신생아 중환자실' },
  { en: 'Pediatric ICU (PICU)', ko: '소아 중환자실' },
  { en: 'Burn Unit', ko: '화상 치료실' },
  { en: 'Cath Lab', ko: '심혈관 촬영실' },
  { en: 'Physiotherapy Center', ko: '물리치료실' },
  { en: 'Cafeteria', ko: '식당' },
  { en: 'Ambulance Service', ko: '구급차 서비스' },
  { en: 'Counseling Center', ko: '상담실' },
  { en: 'Sleep Lab', ko: '수면센터' },
  { en: 'Medical Imaging', ko: '의료 영상실' },
  { en: 'Bone Densitometry', ko: '골밀도 검사실' },
  { en: 'Pain Clinic', ko: '통증 클리닉' },
  { en: 'Sterilization Unit', ko: '멸균실' }
].map(f => `${f.en} / ${f.ko}`);

const specialties = [
  { en: 'General Hospital', ko: '종합병원' },
  { en: 'Internal Medicine', ko: '내과' },
  { en: 'Family Medicine', ko: '가정의학과' },
  { en: 'Cardiology', ko: '심장내과' },
  { en: 'Gastroenterology', ko: '소화기내과' },
  { en: 'Pulmonology', ko: '호흡기내과' },
  { en: 'Endocrinology', ko: '내분비내과' },
  { en: 'Nephrology', ko: '신장내과' },
  { en: 'Hematology', ko: '혈액내과' },
  { en: 'Oncology', ko: '종양내과' },
  { en: 'Rheumatology', ko: '류마티스내과' },
  { en: 'Neurology', ko: '신경과' },
  { en: 'Surgery', ko: '외과' },
  { en: 'Neurosurgery', ko: '신경외과' },
  { en: 'Orthopedics', ko: '정형외과' },
  { en: 'Plastic Surgery', ko: '성형외과' },
  { en: 'Pediatrics', ko: '소아과' },
  { en: 'Obstetrics & Gynecology', ko: '산부인과' },
  { en: 'Urology', ko: '비뇨기과' },
  { en: 'Dermatology', ko: '피부과' },
  { en: 'Ophthalmology', ko: '안과' },
  { en: 'Otolaryngology (ENT)', ko: '이비인후과' },
  { en: 'Psychiatry', ko: '정신건강의학과' },
  { en: 'Dentistry', ko: '치과' },
  { en: 'Anesthesiology', ko: '마취통증의학과' },
  { en: 'Radiology', ko: '영상의학과' },
  { en: 'Nuclear Medicine', ko: '핵의학과' },
  { en: 'Rehabilitation Medicine', ko: '재활의학과' },
  { en: 'Pain Medicine', ko: '통증의학과' },
  { en: 'Infectious Diseases', ko: '감염내과' },
  { en: 'Allergy & Immunology', ko: '알레르기내과' },
  { en: 'Occupational & Environmental Medicine', ko: '산업의학과' },
  { en: 'Geriatrics', ko: '노인의학과' }
].map(s => `${s.en} / ${s.ko}`);

export default function AddHospital() {
  const { error, message } = useSelector(state => state.Hospital);
  const { enqueueSnackbar } = useSnackbar(); 
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const methods = useForm({
    resolver: zodResolver(hospitalSchema),
    defaultValues: {
      specialties: [],
      facilities: [],
      insurance: []
    }
  });

  const onSubmit = (data) => {
    console.log(data);
    dispatch(createHospital(data, navigate, enqueueSnackbar));
    // Handle form submission
  };

  useEffect(() => {
    if(error) {
      enqueueSnackbar(error, { variant: 'error' });
    }
  }, [error]);

  return (
    <div className="min-h-screen inset-0 bg-gradient-to-r from-gray-200/20 to-purple-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-8">
          <div className="inline-flex p-4 bg-purple-100 rounded-full mb-4">
            <Building2 className="h-12 w-12 text-indigo-700" />
          </div>
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Hospital Registration / 병원 등록</h2>
          <p className="text-gray-600">Join DoctorHaus network / DoctorHaus에서 더 많은 환자들을 만나보세요</p>
        </div>

        <div className="bg-white backdrop-blur-lg p-8 rounded-2xl shadow-xl">
          <FormProvider {...methods}>
            <form onSubmit={methods.handleSubmit(onSubmit)} className="space-y-6">
              <FormInput
                label="Hospital Name / 병원명"
                name="name"
                placeholder="Seoul Central Hospital / 서울 중앙 병원"
                icon={<Building2 size={20} />}
              />

              <FormInput
                label="Phone Number / 전화번호"
                name="phone"
                placeholder="02-1234-5678"
                icon={<Phone size={20} />}
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormInput
                  label="State/Province / 시/도"
                  name="state"
                  placeholder="Seoul / 서울특별시"
                  icon={<MapPin size={20} />}
                />
                <FormInput
                  label="City / 시/군/구"
                  name="city"
                  placeholder="Gangnam-gu / 강남구"
                  icon={<MapPin size={20} />}
                />
              </div>

              <FormInput
                label="Detailed Address / 상세주소"
                name="address"
                placeholder="123 Teheran-ro / 테헤란로 123"
                icon={<MapPin size={20} />}
              />

              <FormInput
                label="Operating Hours / 운영 시간"
                name="operatingHours"
                placeholder="Mon-Fri 9:00-18:00 / 월-금 9:00-18:00"
                icon={<Clock size={20} />}
              />

              <FormInput
                label="Emergency Contact / 응급 연락처"
                name="emergencyContact"
                placeholder="010-1234-5678"
                icon={<PhoneCall size={20} />}
              />

              {/* New Website Field */}
              <FormInput
                label="Website / 웹사이트"
                name="website"
                placeholder="https://www.example.com / https://www.example.com"
                icon={<Globe size={20} />}
              />

              {/* New Email Field */}
              <FormInput
                label="Email / 이메일"
                name="email"
                placeholder="contact@example.com / contact@example.com"
                icon={<Mail size={20} />}
              />

              <FormToggle
                label="Available for urgent care / 응급 진료 가능"
                name="providesUrgentCare"
              />

              <FormCheckboxGroup
                label="Specialties / 전문 분야"
                name="specialties"
                options={specialties}
              />

              <FormCheckboxGroup
                label="Facilities / 시설 및 장비"
                name="facilities"
                options={facilities}
              />

              <button
                type="submit"
                className="w-full bg-gradient-to-r from-indigo-300 to-blue-500 text-white py-3 px-4 rounded-xl font-medium hover:from-indigo-600 cursor-pointer hover:to-blue-600 transition duration-200 shadow-lg shadow-purple-500/30"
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
