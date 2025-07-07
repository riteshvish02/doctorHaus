import React, { useEffect, useState } from "react";
import { useForm, FormProvider } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Building2, Phone, MapPin, ArrowLeft } from "lucide-react";
import { hospitalSchema } from "../../../lib/Validation";
import {
  FormInput,
  FormCheckboxGroup,
  FormToggle,
  FormSelect,
} from "../../../lib/FormInput";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import { useSnackbar } from "notistack";
import {
  AdminupdateHospital,
  fetchSingleHospital,
  clearHosError,
  clearHosMessage,
} from "../../../store/actions/hospitalaction";
import Nav from "../../Nav";
import { OperatingHoursInput } from "../../OperatingHoursInput";
import Sidebar from "../Sidebar";

const specialties = [
  { en: "General Hospital", ko: "종합병원" },
  { en: "Internal Medicine", ko: "내과" },
  { en: "Family Medicine", ko: "가정의학과" },
  { en: "Cardiology", ko: "심장내과" },
  { en: "Gastroenterology", ko: "소화기내과" },
  { en: "Pulmonology", ko: "호흡기내과" },
  { en: "Endocrinology", ko: "내분비내과" },
  { en: "Nephrology", ko: "신장내과" },
  { en: "Hematology", ko: "혈액내과" },
  { en: "Oncology", ko: "종양내과" },
  { en: "Rheumatology", ko: "류마티스내과" },
  { en: "Neurology", ko: "신경과" },
  { en: "Surgery", ko: "외과" },
  { en: "Neurosurgery", ko: "신경외과" },
  { en: "Orthopedics", ko: "정형외과" },
  { en: "Plastic Surgery", ko: "성형외과" },
  { en: "Pediatrics", ko: "소아과" },
  { en: "Obstetrics & Gynecology", ko: "산부인과" },
  { en: "Urology", ko: "비뇨기과" },
  { en: "Dermatology", ko: "피부과" },
  { en: "Ophthalmology", ko: "안과" },
  { en: "Otolaryngology (ENT)", ko: "이비인후과" },
  { en: "Psychiatry", ko: "정신건강의학과" },
  { en: "Dentistry", ko: "치과" },
  { en: "Anesthesiology", ko: "마취통증의학과" },
  { en: "Radiology", ko: "영상의학과" },
  { en: "Nuclear Medicine", ko: "핵의학과" },
  { en: "Rehabilitation Medicine", ko: "재활의학과" },
  { en: "Pain Medicine", ko: "통증의학과" },
  { en: "Infectious Diseases", ko: "감염내과" },
  { en: "Allergy & Immunology", ko: "알레르기내과" },
  { en: "Occupational & Environmental Medicine", ko: "산업의학과" },
  { en: "Geriatrics", ko: "노인의학과" },
].map((s) => `${s.en} / ${s.ko}`);

const hospitalTypes = [
  { value: "university", label: "University Hospital / 대학병원" },
  { value: "general", label: "General Hospital / 종합병원" },
  { value: "local clinic", label: "Local Clinic / 동네의원/개인병원" },
  {
    value: "traditional korean medicine clinic",
    label: "Traditional Korean Medicine Clinic / 한의원",
  },
];

export default function AdminEditHospitalPage() {
  const { hospitalId } = useParams();
  const { error, message, hospital } = useSelector((state) => state.Hospital);
  const { enqueueSnackbar } = useSnackbar();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);

  const methods = useForm({
    resolver: zodResolver(hospitalSchema),
    defaultValues: {
      specialties: [],
      insurance: [],
      hospitalType: "",
      operatingHours: {
        weekdayStart: "9:00 AM",
        weekdayEnd: "6:00 PM",
        saturdayOpen: false,
        saturdayStart: "9:00 AM",
        saturdayEnd: "2:00 PM",
        sundayOpen: false,
        sundayStart: "9:00 AM",
        sundayEnd: "2:00 PM",
      },
    },
  });

  // Function to parse operating hours string into structured object
  const parseOperatingHours = (hoursString) => {
    if (!hoursString) {
      return {
        weekdayStart: "9:00 AM",
        weekdayEnd: "6:00 PM",
        saturdayOpen: false,
        saturdayStart: "9:00 AM",
        saturdayEnd: "2:00 PM",
        sundayOpen: false,
        sundayStart: "9:00 AM",
        sundayEnd: "2:00 PM",
      };
    }

    // Default values
    const result = {
      weekdayStart: "9:00 AM",
      weekdayEnd: "6:00 PM",
      saturdayOpen: false,
      saturdayStart: "9:00 AM",
      saturdayEnd: "2:00 PM",
      sundayOpen: false,
      sundayStart: "9:00 AM",
      sundayEnd: "2:00 PM",
    };

    // Parse weekday hours
    const weekdayMatch = hoursString.match(
      /Mon-Fri: (.*?) - (.*?) \/ 평일: (.*?) - (.*?)(,|$)/
    );
    if (weekdayMatch) {
      result.weekdayStart = weekdayMatch[1];
      result.weekdayEnd = weekdayMatch[2];
    }

    // Parse Saturday hours
    const saturdayMatch = hoursString.match(
      /Sat: (.*?) - (.*?) \/ 토: (.*?) - (.*?)(,|$)/
    );
    if (saturdayMatch) {
      result.saturdayOpen = true;
      result.saturdayStart = saturdayMatch[1];
      result.saturdayEnd = saturdayMatch[2];
    } else if (hoursString.includes("Sat: Closed")) {
      result.saturdayOpen = false;
    }

    // Parse Sunday hours
    const sundayMatch = hoursString.match(
      /Sun & Holidays: (.*?) - (.*?) \/ 일 및 공휴일: (.*?) - (.*?)(,|$)/
    );
    if (sundayMatch) {
      result.sundayOpen = true;
      result.sundayStart = sundayMatch[1];
      result.sundayEnd = sundayMatch[2];
    } else if (hoursString.includes("Sun & Holidays: Closed")) {
      result.sundayOpen = false;
    }

    return result;
  };

  // Function to format operating hours into a readable string
  const formatOperatingHours = (hours) => {
    let formatted = `Mon-Fri: ${hours.weekdayStart} - ${hours.weekdayEnd} / 평일: ${hours.weekdayStart} - ${hours.weekdayEnd}`;

    if (hours.saturdayOpen) {
      formatted += `, Sat: ${hours.saturdayStart} - ${hours.saturdayEnd} / 토: ${hours.saturdayStart} - ${hours.saturdayEnd}`;
    } else {
      formatted += `, Sat: Closed / 토: 휴무`;
    }

    if (hours.sundayOpen) {
      formatted += `, Sun & Holidays: ${hours.sundayStart} - ${hours.sundayEnd} / 일 및 공휴일: ${hours.sundayStart} - ${hours.sundayEnd}`;
    } else {
      formatted += `, Sun & Holidays: Closed / 일 및 공휴일: 휴무`;
    }

    return formatted;
  };

  useEffect(() => {
    dispatch(fetchSingleHospital(hospitalId))
      .then(() => setLoading(false))
      .catch(() => {
        enqueueSnackbar("Failed to load hospital data", { variant: "error" });
        navigate("/");
      });
  }, [hospitalId, dispatch, enqueueSnackbar, navigate]);

  useEffect(() => {
    if (hospital && !loading) {
      // Parse operating hours
      const parsedHours = parseOperatingHours(hospital.operatingHours);

      // Reset form with hospital data
      methods.reset({
        name: hospital.name || "",
        hospitalType: hospital.hospitalType || "",
        phone: hospital.phone || "",
        address: hospital.address || "",
        operatingHours: parsedHours,
        providesUrgentCare: hospital.providesUrgentCare || false,
        specialties: hospital.specialties || [],
        insurance: hospital.insurance || [],
      });
    }
  }, [hospital, loading, methods]);

  const onSubmit = (data) => {
    // Format operating hours into a readable string for storing
    const formattedHours = formatOperatingHours(data.operatingHours);

    // Replace the operatingHours object with the formatted string
    const formattedData = {
      ...data,
      operatingHours: formattedHours,
    };

    dispatch(
      AdminupdateHospital(hospitalId, formattedData, navigate, enqueueSnackbar)
    );
  };

  useEffect(() => {
    if (message) {
      dispatch(clearHosMessage());
    }
    if (error) {
      enqueueSnackbar(error, { variant: "error" });
      dispatch(clearHosError());
    }
  }, [error, message, enqueueSnackbar, dispatch]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
      </div>
    );
  }

  return (
    <>
      <div className="h-screen flex">
        <Sidebar />
        <div className="flex-1 flex flex-col">
          <header className="bg-white shadow-sm border-b px-6 py-4">
            <div className="max-md:flex-col flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  의사 관리 (Doctor Management)
                </h1>
                <p className="text-gray-600">
                  의사 계정 관리 및 모니터링 (Manage and monitor doctor
                  accounts)
                </p>
              </div>
              <button
                onClick={() => navigate(-1)}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center gap-2"
              >
                <ArrowLeft className="w-4 h-4" />
                뒤로 가기 (Go Back)
              </button>
            </div>
          </header>
          <div style={{
              scrollbarWidth: "none", // Firefox
              msOverflowStyle: "none", // IE/Edge
            }}
            className="w-[60%] max-md:w-full mx-auto h-[80vh]   overflow-y-scroll">
            <div >
              <div className="text-center mb-8">
                <div className="inline-flex p-4 bg-purple-100 rounded-full mb-4">
                  <Building2 className="h-12 w-12 text-indigo-700" />
                </div>
                <h2 className="text-3xl font-bold text-gray-900 mb-2">
                  Edit Hospital / 병원 정보 수정
                </h2>
                <p className="text-gray-600">
                  Update your hospital information / 병원 정보를 최신 상태로
                  유지하세요
                </p>
              </div>

              <div className="bg-white backdrop-blur-lg p-8 rounded-2xl shadow-xl border border-gray-300">
                <FormProvider {...methods}>
                  <form
                    onSubmit={methods.handleSubmit(onSubmit)}
                    className="space-y-6"
                  >
                    <FormInput
                      label="Hospital Name / 병원명"
                      name="name"
                      placeholder="Seoul Central Hospital / 서울 중앙 병원"
                      icon={<Building2 size={20} />}
                    />

                    <FormSelect
                      label="Hospital Type / 병원 유형"
                      name="hospitalType"
                      options={hospitalTypes}
                      icon={<Building2 size={20} />}
                    />

                    <FormInput
                      label="Phone Number / 전화번호"
                      name="phone"
                      placeholder="02-1234-5678"
                      icon={<Phone size={20} />}
                    />

                    <FormInput
                      label="Detailed Address / 상세주소"
                      name="address"
                      placeholder="123 Teheran-ro / 테헤란로 123"
                      icon={<MapPin size={20} />}
                    />

                    <OperatingHoursInput />

                    <FormToggle
                      label="Available for urgent care / 응급 진료 가능"
                      name="providesUrgentCare"
                    />

                    <FormCheckboxGroup
                      label="Specialties / 전문 분야"
                      name="specialties"
                      options={specialties}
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
                        className="w-2/3 bg-gradient-to-r from-indigo-300 to-blue-500 text-white py-3 px-4 rounded-xl font-medium hover:from-indigo-600 hover:to-blue-600 transition duration-200 shadow-lg shadow-purple-500/30"
                      >
                        Update / 수정하기
                      </button>
                    </div>
                  </form>
                </FormProvider>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
