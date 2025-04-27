import React, { useEffect, useState } from 'react'
import Navbar from './Navbar';
import { Link, useNavigate } from 'react-router-dom';
import { Building2, Search, Stethoscope } from 'lucide-react';
import { useSnackbar } from 'notistack';
import Nav from './Nav';
import { useDispatch, useSelector } from 'react-redux';
import { searchHospitals, clearHosError, clearHospitals } from '../store/actions/hospitalaction'
import { searchDoctors, clearDoctors } from '../store/actions/doctoraction'
import { FaStethoscope } from "react-icons/fa";

const Home = () => {
    const { enqueueSnackbar } = useSnackbar();

    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { hospitals, error } = useSelector((state) => state.Hospital);
    const { doctors } = useSelector((state) => state.Doctor);
    const doctorError = useSelector((state) => state.Doctor.error);
    const [searchTerm, setSearchTerm] = useState("");
    const [results, setResults] = useState([]);
    const [selectedIndex, setSelectedIndex] = useState(-1);
    const [showResults, setShowResults] = useState(false);
    const [showDocResults, setShowDocResults] = useState(false);
    const [isDoctorSearch, setIsDoctorSearch] = useState(false);
    console.log(isDoctorSearch);

    useEffect(() => {
        if (searchTerm.trim() === "") {
            setResults([]);
            setShowResults(false);
            setShowDocResults(false);
            dispatch(clearHospitals());
            dispatch(clearDoctors());
            return;
        }

        dispatch(clearHospitals());
        dispatch(clearDoctors());

        if (isDoctorSearch) {
            dispatch(searchDoctors({ name: searchTerm }));
        } else {
            dispatch(searchHospitals({ name: searchTerm }));
        }
    }, [searchTerm, isDoctorSearch, dispatch])

    useEffect(() => {
        if (error) {
            enqueueSnackbar(error, { variant: "error" });
            dispatch(clearHosError());
        } else if (doctorError) {
            enqueueSnackbar(doctorError, { variant: "error" });
        }
    }, [error, doctorError])

    useEffect(() => {
        if (isDoctorSearch) {
            if (doctors.length > 0) {
                setResults(doctors);
                setShowDocResults(true);
                setShowResults(false);
            } else {
                setResults([]);
                setShowDocResults(false);
                setShowResults(false);
            }
        } else {
            if (hospitals.length > 0) {
                setResults(hospitals);
                setShowResults(true);
                setShowDocResults(false);
            } else {
                setResults([]);
                setShowResults(false);
                setShowDocResults(false);
            }
        }
        console.log(isDoctorSearch, "isdc");

    }, [hospitals, doctors, isDoctorSearch]);

    const handleKeyDown = (e) => {
        if (!showResults && !showDocResults) {
            if (e.key === "Enter") {
                if(isDoctorSearch){
                    navigate(`/search?doctorName=${searchTerm}`); 
                }else{
                    navigate(`/search?hospitalName=${searchTerm}`);
                }
            }
            return;
        }
    
        console.log(selectedIndex, "key");
    
        switch (e.key) {
            case "ArrowDown":
                e.preventDefault();
                setSelectedIndex((prev) => (prev < results.length - 1 ? prev + 1 : prev));
                break;
            case "ArrowUp":
                e.preventDefault();
                setSelectedIndex((prev) => (prev > 0 ? prev - 1 : prev));
                break;
            case "Enter":
                if (selectedIndex >= 0 && selectedIndex < results.length) {
                    const selectedItem = results[selectedIndex];
                    if (selectedItem && selectedItem._id) {
                        if (isDoctorSearch) {
                            navigate(`/${selectedItem._id}/doctorreview`);
                        } else {
                            navigate(`/${selectedItem._id}/hospitalreview`);
                        }
                        setShowResults(false);
                        setShowDocResults(false);
                    }
                } else {
                    if(isDoctorSearch){
                        navigate(`/search?doctorName=${searchTerm}`); 
                    }else{
                        navigate(`/search?hospitalName=${searchTerm}`);
                    }
                }
                break;
            case "Escape":
                setShowResults(false);
                setShowDocResults(false);
                break;
            default:
                break;
        }
    };
    
    
    return (
        <>
            <div className="min-h-screen">
                {/* Navbar */}
                <Nav />
                <div className=''>
                <section
                    className="font-montserrat text-customBlack relative flex flex-col items-center bg-white justify-center h-[90vh] text-center bg-cover bg-center px-2"
                    style={{ backgroundImage: `url('./banner.jpg')` }} // Replace with your image URL
                >
                    {/* Overlay for better text visibility */}
                    <div className="absolute inset-0  bg-black/40 "></div>

                    {/* Content */}
                    <div className=" z-10 text-white">
                        <h1 className="text-4xl font-bold md:text-6xl">DOCTOR HAUS</h1>
                        <p className="mt-4 text-lg md:text-xl">
                            당신의 이야기로 완성되는 당신만의 의료지도
                            {/* Your own medical map completed with your story */}
                        </p>
                        {/* Input Field */}
                        <div className="w-full max-w-md  relative">
                            <div className="relative mt-6">
                                <span className="absolute inset-y-0 left-3 md:left-8 flex items-center text-gray-900 text-2xl w-[22px]">
                                    <FaStethoscope />
                                </span>
                                <input
                                    type="text"
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    onKeyDown={handleKeyDown}
                                    placeholder={isDoctorSearch ? "의사 이름으로 검색하기" : "병원 이름으로 검색하기"} /*Enter the hospital name*/
                                    className="w-full px-10 py-3 bg-white text-gray-700 placeholder-gray-400 rounded-lg shadow-lg md:w-96 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                />
                            </div>
                            {showResults && results.length > 0 && (
                            <div className='absolute w-full flex items-center justify-center mt-2   max-h-80 overflow-y-auto '>
                                <div className=" md:w-96 bg-white rounded-lg shadow-lg border border-gray-200 ">
                                    {results.slice(0, 5).map((result, index) => (
                                        <Link to={`/${result._id}/hospitalreview`}
                                            key={result._id}
                                            className={`px-4 block  cursor-pointer border-t-2 border-gray-300 py-6  ${index === selectedIndex
                                                ? 'bg-blue-400 text-white'
                                                : 'hover:bg-blue-400'
                                                }`}
                                            onClick={() => {
                                                setSearchTerm(result.name);
                                                setShowResults(false);
                                            }}
                                        >
                                            <div className='flex gap-3'>
                                                <span className='font-bold flex items-center gap-2 text-gray-700'><Building2 /></span>
                                                <span className='my-2  text-gray-700 flex flex-col'> <span className='font-bold text-lg'>{result.name}</span> <span className='text-sm text-gray-600'>{result.address}</span></span>
                                            </div>
                                        </Link>
                                    ))}
                                </div>
                            </div>
                            )}
                           

                            {(showResults || showDocResults) && results.length === 0 && (
                                <div className="absolute w-full mt-2 mx-auto bg-white md:w-96 rounded-lg shadow-lg border border-gray-200">
                                    <div className="px-4 py-3 text-gray-500">
                                        No results found
                                    </div>
                                </div>
                            )}
                            {showDocResults && results.length > 0 && (
                            <div className='absolute w-full flex items-center justify-center mt-2   max-h-80 overflow-y-auto '>
                                <div className="md:w-96 bg-white rounded-lg shadow-lg border border-gray-200">
                                    {results.slice(0, 5).map((result, index) => (
                                        <Link to={`/${result._id}/doctorreview`}
                                            key={result._id}
                                            className={`px-4 block  cursor-pointer border-t-2 border-gray-300 py-6  ${index === selectedIndex
                                                ? 'bg-blue-400 text-white'
                                                : 'hover:bg-blue-400'
                                                }`}
                                            onClick={() => {
                                                setSearchTerm(result.name);
                                                setShowResults(false);
                                            }}
                                        >
                                            <div className='flex gap-3'>
                                                <span className='font-bold flex items-center gap-2 text-gray-700'><Stethoscope /></span>
                                                <span className='my-2  text-gray-700 flex flex-col'> <span className='font-bold text-lg'>{result.name}</span> <span className='text-sm text-gray-600 flex items-center gap-1'><Building2 className='scale-[.8]' /> {result.hospital.name}</span></span>
                                            </div>
                                        </Link>
                                    ))}
                                </div>
                            </div>
                            )}
                        </div>

                        {/* Link */}
                        <p  onClick={() => setIsDoctorSearch((prev) => !prev)}
                            className="block mt-4 text-sm md:text-lg bg-white py-2 w-[65%] mx-auto rounded-xl text-black hover:cursor-pointer underline hover:text-blue-400"
                        >
                            {isDoctorSearch ? "의사 이름으로 검색하기" : "병원 이름으로 검색하기 "}
                            {/* Search by doctor name */}
                        </p>
                    </div>
                </section>
                </div>
                <section className="py-12 px-2 bg-white font-montserrat">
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
                            <Link to={'/register'}>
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
                <section className="py-12 bg-white font-montserrat">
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
