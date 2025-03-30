import { z } from 'zod';

export const doctorSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters / 이름은 2자 이상이어야 합니다'),
  specialties: z.array(z.string()).min(1, 'Please select at least one specialty / 최소 1개의 전문 분야를 선택해주세요'),
  experience: z
    .number({ invalid_type_error: 'Experience must be a number / 숫자를 입력해주세요' })
    .min(0, 'Experience must be at least 0 / 경력은 0 이상이어야 합니다'),
  patientsHandled: z
    .number({ invalid_type_error: 'Patients handled must be a number / 숫자를 입력해주세요' })
    .min(0, 'Patients handled must be at least 0 / 환자 수는 0 이상이어야 합니다'),
  certifications: z
    .array(z.string())
    .min(1, 'Please select at least one certification / 최소 1개의 자격증을 선택해주세요'),
  providesUrgentCare: z.boolean(),
  education: z.string().min(1, 'Please enter your education / 학력을 입력해주세요'),
  hospital: z.string().min(1, 'Hospital name is required / 병원 이름을 입력해주세요'),
  country: z.string().min(1, 'Country is required / 국가를 입력해주세요'),
  state: z.string().min(1, 'State is required / 주/도를 입력해주세요'),
  availability: z.string().min(1, 'Availability is required / 이용 가능 시간을 입력해주세요'),
  phone: z.string().regex(/^\d{10,11}$/, 'Please enter a valid phone number / 올바른 전화번호를 입력해주세요'),
  email: z.string().email('Please enter a valid email address / ��바른 이���일 주소를 입력해주세요'),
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
  website: z.string().url('Please enter a valid website URL / 올바른 웹사이트 URL을 입력해주세요'),
  email: z.string().email('Please enter a valid email address / 올바른 이메일 주소를 입력해주세요'),
});
