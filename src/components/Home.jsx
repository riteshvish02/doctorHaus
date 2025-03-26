import React, { useEffect, useState } from 'react'
import Navbar from './Navbar';
import { Link } from 'react-router-dom';
import { Search, Stethoscope, Star, Heart, Menu, ArrowRight, Building2, Award, Calendar, X } from 'lucide-react';
import { useSnackbar } from 'notistack';
import Nav from './Nav';

const Home = () => {
    const { enqueueSnackbar } = useSnackbar();
    const [searchQuery, setSearchQuery] = useState('');
    useEffect(() =>{
        // enqueueSnackbar('Welcome to Doctor Haus!', { variant: 'success' });
    },[])
    return (
        <>
            <div className="min-h-screen bg-indigo-300/20">
                {/* Navbar */}
                <Nav/>
                <div className="hero">
                    {/* Hero Section */}
                    <div className="relative h-[100vh] max-md:pt-[15vh]">
                        <div className="absolute inset-0 z-0">
                            <img
                                src="./banner.jpg"
                                alt="Background"
                                className="w-full h-full object-cover"
                            />
                            <div className="absolute inset-0 bg-gradient-to-r  from-indigo-500/50 to-purple-300/60 mix-blend-multiply" />
                        </div>
                        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-32 md:py-42 ">
                            <div className="max-w-3xl  mx-auto text-center">
                                <h1 className="text-4xl md:text-6xl font-bold leading-6xl md:leading-tight text-white mb-6">
                                    신뢰 리뷰로 병원 찾기 <br /> DoctorHaus
                                </h1>
                                <p className="text-xl text-blue-100 mb-12">
                                    신뢰할 수 있는 리뷰로 당신에게 맞는 의사와 병원을 찾아보세요
                                </p>

                                {/* Search Bar */}
                                <div className="relative max-w-2xl mx-auto">
                                    <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-3 flex items-center border border-white/20">
                                        <Search className="h-5 w-10 text-white ml-3" />
                                        <input
                                            type="text"
                                            placeholder="의사 또는 병원 검색..."
                                            className="w-full px-4 py-3 bg-transparent text-white placeholder-blue-200 focus:outline-none"
                                            value={searchQuery}
                                            onChange={(e) => setSearchQuery(e.target.value)}
                                        />
                                        <button className="bg-white text-indigo-600 font-bold px-6 py-3 rounded-xl hover:bg-blue-50 transition-colors whitespace-nowrap flex items-center">
                                            검색
                                            <ArrowRight className="ml-2 h-4 w-4" />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* <div className="absolute bottom-0 left-0 right-0 h-18 bg-gradient-to-t from-indigo-bg-indigo-300/20 to-transparent" /> */}
                    </div>

                    {/* Featured Doctors */}
                    <div className="relative bg-indigo-300/20 py-14">
                        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                            <h2 className="text-3xl font-bold text-gray-900 text-center mb-12">추천 의료진</h2>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                                {[
                                    {
                                        image: "https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80",
                                        name: "김지훈 의사 (Dr. Ji-hoon Kim)",
                                        hospital: "서울중앙병원",
                                        specialty: "심장전문의 (Cardiologist)",
                                        rating: 4.9
                                    },
                                    {
                                        image: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80",
                                        name: "이서연 의사 (Dr. Seo-yeon Lee)",
                                        hospital: "미래아동병원",
                                        specialty: "소아과전문의 (Pediatrician)",
                                        rating: 4.8
                                    },
                                    {
                                        image: "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&q=80",
                                        name: "박현우 의사 (Dr. Hyun-woo Park)",
                                        hospital: "연세정형외과",
                                        specialty: "정형외과전문의 (Orthopedic Surgeon)",
                                        rating: 4.9
                                    }
                                ].map((doctor, index) => (
                                    <div key={index} className="bg-white rounded-2xl shadow-lg overflow-hidden group hover:shadow-xl transition-shadow">
                                        <div className="relative h-48 overflow-hidden">
                                            <img src={doctor.image} alt={doctor.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                                        </div>
                                        <div className="p-6">
                                            <h3 className="text-xl font-semibold text-gray-900">{doctor.name}</h3>
                                            <p className="text-gray-500 text-sm mb-1">{doctor.hospital}</p>
                                            <p className="text-indigo-600 mb-2">{doctor.specialty}</p>
                                            <div className="flex items-center">
                                                <Star className="h-5 w-5 text-yellow-400 fill-current" />
                                                <span className="ml-2 text-gray-600">{doctor.rating}</span>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                    {/* Features Section */}
                    <div className="bg-indigo-300/20 py-14">
                        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                            <div className=" grid grid-cols-1 md:grid-cols-3 gap-8">
                                <div className="bg-white rounded-2xl p-8 shadow-lg hover:shadow-xl transition-shadow">
                                    <div className="bg-indigo-100 rounded-xl p-3 w-fit mb-6">
                                        <Star className="h-8 w-8 text-indigo-600" />
                                    </div>
                                    <h3 className="text-xl font-semibold mb-4 text-gray-900">신뢰성 있는 평가</h3>
                                    <p className="text-gray-600">실제 환자들의 경험을 바탕으로 한 솔직한 리뷰를 확인하세요</p>
                                </div>

                                <div className="bg-white rounded-2xl p-8 shadow-lg hover:shadow-xl transition-shadow">
                                    <div className="bg-blue-100 rounded-xl p-3 w-fit mb-6">
                                        <Building2 className="h-8 w-8 text-blue-600" />
                                    </div>
                                    <h3 className="text-xl font-semibold mb-4 text-gray-900">전국 병원 검색</h3>
                                    <p className="text-gray-600">전국의 모든 병원 정보를 한눈에 확인하실 수 있습니다</p>
                                </div>

                                <div className="bg-white rounded-2xl p-8 shadow-lg hover:shadow-xl transition-shadow">
                                    <div className="bg-purple-100 rounded-xl p-3 w-fit mb-6">
                                        <Award className="h-8 w-8 text-purple-600" />
                                    </div>
                                    <h3 className="text-xl font-semibold mb-4 text-gray-900">검증된 전문의</h3>
                                    <p className="text-gray-600">자격을 갖춘 전문의들이 최상의 진료를 제공합니다</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Stats Section */}
                    <div className="relative bg-indigo-600 py-20">
                        <div className="absolute inset-0">
                            <img
                                src="https://images.unsplash.com/photo-1504813184591-01572f98c85f?auto=format&fit=crop&q=80"
                                alt="Background"
                                className="w-full h-full object-cover opacity-10"
                            />
                        </div>
                        <div className=" relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
                                <div>
                                    <div className="text-4xl font-bold text-white">50,000+</div>
                                    <div className="mt-2 text-indigo-200">등록된 의사</div>
                                </div>
                                <div>
                                    <div className="text-4xl font-bold text-white">3,000+</div>
                                    <div className="mt-2 text-indigo-200">제휴 병원</div>
                                </div>
                                <div>
                                    <div className="text-4xl font-bold text-white">100,000+</div>
                                    <div className="mt-2 text-indigo-200">월간 예약</div>
                                </div>
                                <div>
                                    <div className="text-4xl font-bold text-white">98%</div>
                                    <div className="mt-2 text-indigo-200">만족도</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <section className="py-12 px-2  font-montserrat">
                    {/* Main Content */}
                    <div className="text-center max-w-2xl mx-auto">
                        <h2 className="text-3xl font-bold md:text-4xl">
                            {"다시 오신 것을 환영합니다! Doctor Haus 가족이 되어주세요"}
                            {/* Welcome back! Join the Doctor Haus family */}
                        </h2>
                        <p className="mt-4 text-gray-700 px-3">
                            당신의 이야기와 경험은 대한민국 의료의 새로운 기준이 됩니다
                            {/* Your story and experience will become a new standard for medical care in Korea. */}
                        </p>
                        {<button className="bg-gradient-to-r from-blue-500 to-indigo-500 text-white px-8 py-4 rounded-xl hover:from-blue-600 hover:to-indigo-600 transition-all duration-300 mt-4 shadow-lg hover:shadow-indigo-200 text-lg font-medium">
                            <Link to={'/signup'}>
                                회원가입
                                {/* Join the Membership */}
                            </Link>
                        </button>}
                    </div>

                    {/* Reasons Section */}
                    <div className="grid grid-cols-1 gap-6 lg:gap-2 mt-10 md:grid-cols-3 lg:w-[65vw] lg:mx-auto md:px-2">
                        {/* Reason 1 */}
                        <div className="text-center">
                            <img
                                src="/hos1.JPG"
                                alt="Reason 1"
                                className="w-48 h-48 lg:w-60 lg:h-60 mx-auto rounded-md"
                            />
                            <p className="mt-2 font-medium text-gray-800 flex flex-col">
                                <span className="text-sm">당신의 평가는 항상 익명으로 처리됩니다</span>
                                <span className="text-xs px-3 mt-2 md:mt-3 text-gray-500">모든 사용자의 평가는 익명으로 처리되며, 개인정보가 노출되지 않습니다</span>
                            </p>
                        </div>
                        {/* Reason 2 */}
                        <div className="text-center">
                            <img
                                src="/hos2.JPG"
                                alt="Reason 2"
                                className="w-48 h-48 lg:w-60 lg:h-60 mx-auto rounded-md"
                            />
                            <p className="mt-2 font-medium text-gray-800 flex flex-col">
                                <span className="text-sm">평가에 공감하거나 공감하지 않을수 있습니다</span>
                                <span className="text-xs px-3 mt-2 md:mt-3 text-gray-500">다른 사용자들이 남긴 평가를 좋아하거나 싫어하며 피드백을 제공하세요</span>
                            </p>
                        </div>
                        {/* Reason 3 */}
                        <div className="text-center">
                            <img
                                src="/hos3.JPG"
                                alt="Reason 3"
                                className="w-48 h-48 lg:w-60 lg:h-60 mx-auto rounded-md"
                            />
                            <p className="mt-2 font-medium text-gray-800 flex flex-col">
                                <span className="text-sm">평가를 관리하고 수정할수 있습니다</span>
                                <span className="text-xs px-3 mt-2 md:mt-3 text-gray-500">당신이 제공한 평가를 언제든지 확인하고, 필요에 따라 당신의 의견이 반영되게 합니다</span>
                            </p>
                        </div>
                    </div>
                </section>
                <section className="py-12  font-montserrat">
                    {/* Main About Section */}
                    <div className="max-w-4xl mx-auto px-6">
                        <h2 className="text-center text-3xl font-bold md:text-4xl">About us</h2>
                        <div className="mt-6 space-y-4 text-justify text-gray-800">
                            <p>
                                Doctor Haus <span className='font-sans'>(닥터하우스)</span>는 환자들이 한국에서 가장 적합한 의사와 의료 서비스를 찾을 수 있도록 다양한 사용자 중심의 서비스를 제공합니다. 개개인의 환자들이 부상이나 질환으로 병원 정보를 검색하는 것은 비교적 쉬웠지만, 개별 의사에 대한 평가와 리뷰와 같은 실질적인 정보는 쉽게 얻기 어려웠습니다.
                            </p>
                            <p>닥터하우스는 이러한 정보의 부재와 기존의 폐쇄적인 의료 정보 체계를 개선하기 위해 탄생했습니다. 저희 플랫폼은 전국의 사용자들이 의사와 병원에 대한 평가와 리뷰를 공유할 수 있도록 하며, 의사들의 전문분야와 경력에 대한 상세한 정보를 제공합니다. 닥터하우스는 환자들이 원하는 병원이나 진료를 제공하는 의사를 전문분야, 경력, 위치 등의 기준으로 쉽게 검색할 수 있는 기능을 갖추고 있습니다. 또한, 실제 환자와 보호자들이 작성한 리뷰를 통해 신뢰할 수 있는 정보를 제공하며, 병원과 진료소에 대한 포괄적인 데이터를 통해 지역 내에서 최적의 의료 시설을 찾을 수 있도록 지원합니다. 닥터하우스는 환자 중심의 투명한 의료 정보를 제공함으로써, 의료 선택의 폭을 확장하고 더 나은 의료 경험을 지원하는 것을 목표로 합니다.</p>

                        </div>
                    </div>

                    {/* Our Mission Section */}
                    <div className="mt-12 md:mt-16 md:mb-4 px-4 flex flex-col md:flex-row items-center md:justify-center max-w-6xl mx-auto">
                        {/* Text Content */}
                        <div className="md:w-1/2 md:pr-8 text-center md:text-left">
                            <h3 className="text-2xl font-bold">Our Mission</h3>
                            <p className="mt-4 text-gray-800">
                                병원을 찾는 모든 사람들이 Doctor Haus <span className='font-sans'>(닥터하우스)</span>를 통해 올바른 의료 선택을 하고, 투명한 의료 정보에 대한 접근 권리를 보장받을 수 있다고 믿습니다. 이를 실현하는 것이 저희의 사명이자 미션입니다.
                                {/* Our mission is to revolutionize medical care through transparency, trust, and community-driven feedback. By connecting patients with hospitals and doctors they can trust, we aim to set a new standard for healthcare services. */}
                            </p>
                        </div>

                        {/* Image */}
                        <div className="mt-8 md:mt-0 w-1/2 md:w-1/4 flex justify-center">
                            <img
                                src="/hos4.JPG"
                                alt="Our Mission"
                                className="w-full max-w-md rounded-lg shadow-lg"
                            />
                        </div>
                    </div>
                </section>
            </div>
        </>
    )
}

export default Home
