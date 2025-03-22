import React from 'react';
import { useForm, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Stethoscope, User, Award, Calendar, Globe2, GraduationCap } from 'lucide-react';
import { doctorSchema } from '../lib/Validation';
import { FormInput, FormSelect, FormToggle, FormCheckboxGroup } from '../lib/FormInput';

const specialties = [
  { en: 'Internal Medicine', ko: '내과' },
  { en: 'Surgery', ko: '외과' },
  { en: 'Pediatrics', ko: '소아과' },
  { en: 'Obstetrics & Gynecology', ko: '산부인과' },
  { en: 'Orthopedics', ko: '정형외과' },
  { en: 'Neurosurgery', ko: '신경외과' },
  { en: 'Dermatology', ko: '피부과' },
  { en: 'Ophthalmology', ko: '안과' },
  { en: 'ENT', ko: '이비인후과' },
  { en: 'Urology', ko: '비뇨기과' }
].map(s => `${s.en} / ${s.ko}`);

const languages = [
  { en: 'Korean', ko: '한국어' },
  { en: 'English', ko: '영어' },
  { en: 'Japanese', ko: '일본어' },
  { en: 'Chinese', ko: '중국어' }
].map(l => `${l.en} / ${l.ko}`);

export default function AddDoctor() {
  const methods = useForm({
    resolver: zodResolver(doctorSchema),
    defaultValues: {
      languages: [],
      certifications: []
    }
  });

  const onSubmit = (data) => {
    console.log(data);
    // Handle form submission
  };

  return (
    <div className="min-h-screen inset-0 bg-gradient-to-r from-indigo-600/50 to-blue-600/60  py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-8">
          <div className="inline-flex p-4 bg-blue-100 rounded-full mb-4">
            <Stethoscope className="h-12 w-12 text-blue-600" />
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

              <FormSelect
                label="Specialty / 전문 분야"
                name="specialty"
                options={specialties}
                placeholder="Select your specialty / 전문 분야를 선택하세요"
              />

              <FormInput
                label="Experience (years) / 경력 (년)"
                name="experience"
                type="number"
                min="0"
                icon={<Calendar size={20} />}
              />

              <FormInput
                label="Education / 학력"
                name="education"
                placeholder="e.g., Seoul National University Medical School / 예: 서울대학교 의과대학"
                icon={<GraduationCap size={20} />}
              />

              <FormInput
                label="Certifications / 자격증"
                name="certifications"
                placeholder="Medical License, Board Certification / 의사면허, 전문의 자격증"
                icon={<Award size={20} />}
              />

              <FormCheckboxGroup
                label="Languages / 언어"
                name="languages"
                options={languages}
                icon={<Globe2 size={20} />}
              />

              <FormToggle
                label="Available for urgent care / 응급 진료 가능"
                name="providesUrgentCare"
              />

              <button
                type="submit"
                className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-3 px-4 rounded-xl font-medium hover:from-blue-700 hover:to-indigo-700 transition duration-200 shadow-lg shadow-blue-500/30"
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