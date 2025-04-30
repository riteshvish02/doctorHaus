import { z } from 'zod';

export const doctorSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters / 이름은 2자 이상이어야 합니다'),
  specialties: z.array(z.string()).min(1, 'Please select at least one specialty / 최소 1개의 전문 분야를 선택해주세요'),
  providesUrgentCare: z.boolean(),
  hospital: z.string().min(1, 'Hospital name is required / 병원 이름을 입력해주세요'),
  hospitalAddress: z.string().min(3, "Address must be at least 3 characters"),
});


export const hospitalSchema = z.object({
  name: z.string().min(2, 'Hospital name must be at least 2 characters / 병원 이름은 2자 이상이어야 합니다'),
  address: z.string().min(5, 'Please enter a detailed address / 상세 주소를 입력해주세요'),
  specialties: z.array(z.string()).min(1, 'Please select at least one specialty / 최소 1개의 전문 분야를 선택해주세요'),
  providesUrgentCare: z.boolean(),
  hospitalType: z.string().min(1, 'Hospital type is required'),
  phone: z.string().optional(),
  operatingHours: z.object({
    weekdayStart: z.string(),
    weekdayEnd: z.string(),
    saturdayOpen: z.boolean(),
    saturdayStart: z.string().optional(),
    saturdayEnd: z.string().optional(),
    sundayOpen: z.boolean(),
    sundayStart: z.string().optional(),
    sundayEnd: z.string().optional()
  })
});
export const hospitalReviewSchema = z.object({
  ratings: z.object({
    staffFriendliness: z.number().min(1, 'Staff friendliness rating is required'),
    facilityClean: z.number().min(1, 'Facility cleanliness rating is required'),
    waitingTime: z.number().min(1, 'Waiting time rating is required'),
    accessibility: z.number().min(1, 'Accessibility rating is required'),
    appointmentEase: z.number().optional(),
    emergencyResponse: z.number().optional(),
    overall: z.number().min(1, 'Overall rating is required')
  }).refine(data => {
    // Custom validation for conditional fields
    return true;
  }, {
    message: 'Please complete all relevant ratings',
    path: ['ratings']
  }),
  comment: z.string().min(10, 'Comment must be at least a few sentences'),
  madeAppointment: z.boolean(),
  usedEmergency: z.boolean()
}).refine(data => {
  // If user made appointment, appointment rating is required
  if (data.madeAppointment && (!data.ratings.appointmentEase || data.ratings.appointmentEase < 1)) {
    return false;
  }
  return true;
}, {
  message: 'Appointment ease rating is required if you made an appointment',
  path: ['ratings.appointmentEase']
}).refine(data => {
  // If user used emergency, emergency rating is required
  if (data.usedEmergency && (!data.ratings.emergencyResponse || data.ratings.emergencyResponse < 1)) {
    return false;
  }
  return true;
}, {
  message: 'Emergency response rating is required if you used emergency services',
  path: ['ratings.emergencyResponse']
});