import { z } from 'zod';

export const doctorSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters / 이름은 2자 이상이어야 합니다'),
  specialty: z.string().min(1, 'Please select a specialty / 전문 분야를 선택해주세요'),
  experience: z.number().min(0, 'Please enter years of experience / 경력 년수를 입력해주세요'),
  certifications: z.array(z.string()),
  providesUrgentCare: z.boolean(),
  languages: z.array(z.string()).min(1, 'Please select at least one language / 최소 1개의 언어를 선택해주세요'),
  education: z.string().min(1, 'Please enter your education / 학력을 입력해주세요'),
});

export const hospitalSchema = z.object({
  name: z.string().min(2, 'Hospital name must be at least 2 characters / 병원 이름은 2자 이상이어야 합니다'),
  phone: z.string().regex(/^\d{10,11}$/, 'Please enter a valid phone number / 올바른 전화번호를 입력해주세요'),
  state: z.string().min(1, 'Please select a state/province / 시/도를 선택해주세요'),
  city: z.string().min(1, 'Please enter a city / 시/군/구를 입력해주세요'),
  address: z.string().min(5, 'Please enter a detailed address / 상세 주소를 입력해주세요'),
  specialties: z.array(z.string()).min(1, 'Please select at least one specialty / 최소 1개의 전문 분야를 선택해주세요'),
  facilities: z.array(z.string()),
  emergencyContact: z.string().regex(/^\d{10,11}$/, 'Please enter a valid emergency contact / 올바른 비상연락처를 입력해주세요'),
  providesUrgentCare: z.boolean(),
  operatingHours: z.string().min(1, 'Please enter operating hours / 운영 시간을 입력해주세요'),
  insurance: z.array(z.string()).min(1, 'Please select accepted insurance / 취급 보험을 선택해주세요'),
});