import React from 'react';
import { useForm, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Building2, Phone, MapPin, PhoneCall, Clock, Shield } from 'lucide-react';
import { hospitalSchema } from '../lib/Validation';
import { FormInput, FormCheckboxGroup, FormToggle } from '../lib/FormInput';

const facilities = [
  { en: 'MRI', ko: 'MRI' },
  { en: 'CT Scan', ko: 'CT' },
  { en: 'X-ray', ko: 'X-ray' },
  { en: 'Emergency Room', ko: '응급실' },
  { en: 'ICU', ko: '중환자실' },
  { en: 'Operating Room', ko: '수술실' },
  { en: 'Laboratory', ko: '검사실' },
  { en: 'Rehabilitation', ko: '재활치료실' },
  { en: 'Pharmacy', ko: '약국' },
  { en: 'Parking', ko: '주차장' }
].map(f => `${f.en} / ${f.ko}`);

const specialties = [
  { en: 'General Hospital', ko: '종합병원' },
  { en: 'Internal Medicine', ko: '내과' },
  { en: 'Surgery', ko: '외과' },
  { en: 'Pediatrics', ko: '소아과' },
  { en: 'Obstetrics & Gynecology', ko: '산부인과' },
  { en: 'Orthopedics', ko: '정형외과' },
  { en: 'Neurosurgery', ko: '신경외과' },
  { en: 'Dermatology', ko: '피부과' },
  { en: 'Ophthalmology', ko: '안과' },
  { en: 'ENT', ko: '이비인후과' }
].map(s => `${s.en} / ${s.ko}`);

const insurance = [
  { en: 'National Health Insurance', ko: '국민건강보험' },
  { en: 'Private Insurance', ko: '민간보험' },
  { en: 'International Insurance', ko: '해외보험' },
  { en: 'Workers Compensation', ko: '산재보험' }
].map(i => `${i.en} / ${i.ko}`);

export default function AddHospital() {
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
    // Handle form submission
  };

  return (
    <div className="min-h-screen inset-0 bg-gradient-to-r from-indigo-500/50 to-blue-400/60 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-8">
          <div className="inline-flex p-4 bg-purple-100 rounded-full mb-4">
            <Building2 className="h-12 w-12 text-purple-600" />
          </div>
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Hospital Registration / 병원 등록</h2>
          <p className="text-gray-600">Join DoctorHaus network / DoctorHaus에서 더 많은 환자들을 만나보세요</p>
        </div>

        <div className="bg-white/70 backdrop-blur-lg p-8 rounded-2xl shadow-xl">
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

              <FormCheckboxGroup
                label="Accepted Insurance / 취급 보험"
                name="insurance"
                options={insurance}
              />

              <FormInput
                label="Emergency Contact / 응급 연락처"
                name="emergencyContact"
                placeholder="010-1234-5678"
                icon={<PhoneCall size={20} />}
              />

              <FormToggle
                label="Available for urgent care / 응급 진료 가능"
                name="providesUrgentCare"
              />

              <button
                type="submit"
                className="w-full bg-gradient-to-r from-purple-600 to-blue-600 text-white py-3 px-4 rounded-xl font-medium hover:from-purple-700 hover:to-blue-700 transition duration-200 shadow-lg shadow-purple-500/30"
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