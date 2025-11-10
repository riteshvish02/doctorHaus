import React, { useEffect, useState } from 'react'
import Navbar from './Navbar';
import { Link, useNavigate } from 'react-router-dom';
import { Building2, MessageSquare, MessageSquareHeart, Search, Stethoscope, MapPin, User } from 'lucide-react';
import { useSnackbar } from 'notistack';
import Nav from './Nav';
import { useDispatch, useSelector } from 'react-redux';
import { searchHospitals, clearHosError, clearHospitals } from '../store/actions/hospitalaction'
import { searchDoctors, clearDoctors } from '../store/actions/doctoraction'
import { FaStethoscope, FaTooth, FaEye, FaBrain, FaBaby } from "react-icons/fa";
import { FaRobot } from "react-icons/fa";

const Home = () => {
    const { enqueueSnackbar } = useSnackbar();

    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { hospitals, error } = useSelector((state) => state.Hospital);
    const { doctors } = useSelector((state) => state.Doctor);
    const doctorError = useSelector((state) => state.Doctor.error);
    const [searchTerm, setSearchTerm] = useState("");
    const [location, setLocation] = useState("");
    const [results, setResults] = useState([]);
    const [selectedIndex, setSelectedIndex] = useState(-1);
    const [showResults, setShowResults] = useState(false);
    const [showDocResults, setShowDocResults] = useState(false);
    const [isDoctorSearch, setIsDoctorSearch] = useState(false);
    const [searchClicked, setSearchClicked] = useState(false);
    const [locationSuggestions, setLocationSuggestions] = useState([]);
    const [showLocationSuggestions, setShowLocationSuggestions] = useState(false);

    // Korean locations for dropdown
    const koreanLocations = [
        "서울특별시", "부산광역시", "대구광역시", "인천광역시", "광주광역시", 
        "대전광역시", "울산광역시", "세종특별자치시", "경기도", "강원도",
        "충청북도", "충청남도", "전라북도", "전라남도", "경상북도", "경상남도", "제주특별자치도"
    ];

    // Top searched specialties
    const topSpecialties = [
        { 
            name: "일반의", 
            icon: User, 
            color: "bg-blue-500",
            searchTerm: "일반의"
        },
        { 
            name: "치과", 
            icon: FaTooth, 
            color: "bg-green-500",
            searchTerm: "치과"
        },
        { 
            name: "산부인과", 
            icon: FaBaby, 
            color: "bg-pink-500",
            searchTerm: "산부인과"
        },
        { 
            name: "피부과", 
            icon: Stethoscope, 
            color: "bg-purple-500",
            searchTerm: "피부과"
        },
        { 
            name: "정신건강의학과", 
            icon: FaBrain, 
            color: "bg-indigo-500",
            searchTerm: "정신건강의학과"
        },
        { 
            name: "안과", 
            icon: FaEye, 
            color: "bg-cyan-500",
            searchTerm: "안과"
        }
    ];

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
            dispatch(searchDoctors({ name: searchTerm, location }));
        } else {
            dispatch(searchHospitals({ name: searchTerm, location }));
        }
    }, [searchTerm, isDoctorSearch, dispatch, location])

    // Location suggestions effect
    useEffect(() => {
        if (location.trim() === "") {
            setLocationSuggestions([]);
            setShowLocationSuggestions(false);
        } else {
            const filtered = koreanLocations.filter(loc => 
                loc.toLowerCase().includes(location.toLowerCase())
            );
            setLocationSuggestions(filtered);
            setShowLocationSuggestions(filtered.length > 0);
        }
    }, [location]);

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

        // reset selection when results change
        setSelectedIndex(-1);
    }, [hospitals, doctors, isDoctorSearch]);

    const handleSearch = () => {
        // show green feedback briefly
        setSearchClicked(true);
        setTimeout(() => setSearchClicked(false), 350);

        // navigate to search page with query params
        const qNameKey = isDoctorSearch ? "doctorName" : "hospitalName";
        const qNameVal = encodeURIComponent(searchTerm.trim());
        const qLoc = location.trim() ? `&location=${encodeURIComponent(location.trim())}` : "";
        if (qNameVal) {
            navigate(`/search?${qNameKey}=${qNameVal}${qLoc}`);
            setShowResults(false);
            setShowDocResults(false);
            setShowLocationSuggestions(false);
        }
    };

    const handleKeyDown = (e) => {
        if (showLocationSuggestions) {
            // Handle location suggestions navigation
            switch (e.key) {
                case "ArrowDown":
                    e.preventDefault();
                    setSelectedIndex((prev) => (prev < locationSuggestions.length - 1 ? prev + 1 : prev));
                    break;
                case "ArrowUp":
                    e.preventDefault();
                    setSelectedIndex((prev) => (prev > 0 ? prev - 1 : prev));
                    break;
                case "Enter":
                    if (selectedIndex >= 0 && selectedIndex < locationSuggestions.length) {
                        setLocation(locationSuggestions[selectedIndex]);
                        setShowLocationSuggestions(false);
                        setSelectedIndex(-1);
                    }
                    break;
                case "Escape":
                    setShowLocationSuggestions(false);
                    break;
                default:
                    break;
            }
            return;
        }

        if (!showResults && !showDocResults) {
            if (e.key === "Enter") {
                handleSearch();
            }
            return;
        }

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
                    handleSearch();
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

    const handleLocationSelect = (selectedLocation) => {
        setLocation(selectedLocation);
        setShowLocationSuggestions(false);
        setSelectedIndex(-1);
    };

    const handleSpecialtyClick = (specialty) => {
        setSearchTerm(specialty.searchTerm);
        setIsDoctorSearch(false);
    };

    return (
        <>
            <div className="min-h-screen">
                 <div className="fixed top-40 right-6 z-50">
        <button
          onClick={() => navigate("/chat")}
          className="bg-blue-600 hover:bg-blue-700 text-white rounded-full p-4 shadow-lg animate-bounce"
        >
          <FaRobot className="w-6 h-6" />
        </button>
      </div>
                {/* Navbar */}
                <Nav />
            <div className=''>
    <section
        className="font-montserrat text-customBlack relative flex flex-col items-center bg-white justify-center h-[90vh] text-center bg-cover bg-center px-2"
        style={{ backgroundImage: `url('./banner.jpg')` }}
    >
        {/* Overlay for better text visibility */}
        <div className="absolute inset-0 bg-black/40"></div>

        {/* Content */}
        <div className="z-10 text-white w-full max-w-4xl">
            <h1 className="text-4xl font-bold md:text-6xl mb-2">DOCTOR HAUS</h1>
            <p className="mt-2 text-lg md:text-xl mb-8">
                당신의 이야기로 완성되는 당신만의 의료지도
            </p>
            
            {/* Compact Single Line Search Bar */}
            <div className="bg-white rounded-xl shadow-lg p-1 flex items-center">
                {/* Search Input */}
                <div className="relative flex-1">
                    <span className="absolute inset-y-0 left-3 flex items-center text-gray-400">
                        <Search className="w-5 h-5" />
                    </span>
                    <input
                        type="text"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder="병원, 의사 또는 진료과 검색"
                        className="w-full pl-10 pr-4 py-3 border-0 focus:outline-none focus:ring-0 text-gray-700 placeholder-gray-400 rounded-l-xl"
                    />
                </div>

                {/* Location Input */}
                <div className="relative border-l border-gray-300">
                    <span className="absolute inset-y-0 left-3 flex items-center text-gray-400">
                        <MapPin className="w-4 h-4" />
                    </span>
                    <input
                        type="text"
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        onFocus={() => setShowLocationSuggestions(locationSuggestions.length > 0)}
                        onKeyDown={handleKeyDown}
                        placeholder="위치 선택"
                        className="w-40 pl-8 pr-4 py-3 border-0 focus:outline-none focus:ring-0 text-gray-700 placeholder-gray-400"
                    />
                    
                    {/* Location Suggestions Dropdown */}
                    {showLocationSuggestions && (
                        <div className="absolute left-0 right-0 top-full mt-1 bg-white rounded-lg shadow-lg border border-gray-200 max-h-40 overflow-y-auto z-20">
                            {locationSuggestions.map((suggestion, index) => (
                                <div
                                    key={suggestion}
                                    onClick={() => handleLocationSelect(suggestion)}
                                    className={`px-4 py-2 cursor-pointer border-b border-gray-100 last:border-b-0 ${
                                        index === selectedIndex 
                                        ? 'bg-green-50 text-green-700' 
                                        : 'hover:bg-gray-50'
                                    }`}
                                >
                                    {suggestion}
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Search Button */}
                <button
                    onClick={handleSearch}
                    className={`bg-green-500 hover:bg-green-600 text-white px-6 py-3 rounded-r-xl font-medium transition-all duration-200 ml-1 ${
                        searchClicked ? 'scale-95' : ''
                    }`}
                >
                    검색
                </button>
            </div>

            {/* Search Type Toggle Link - Kept your original toggle */}
            <p 
                onClick={() => setIsDoctorSearch((prev) => !prev)}
                className="block mt-4 text-sm md:text-lg bg-white/90 py-2 w-64 mx-auto rounded-xl text-green-600 hover:cursor-pointer underline hover:text-green-500 font-medium"
            >
                {!isDoctorSearch ? "의사 이름으로 검색하기" : "병원 이름으로 검색하기 "}
            </p>

            {/* Results dropdown (positioned relative to the whole input area) */}
            {showResults && results.length > 0 && (
            <div className='mt-2 w-full max-w-2xl mx-auto max-h-80 overflow-y-auto z-10'>
                <div className="bg-white rounded-lg shadow-lg border border-gray-200">
                    {results.slice(0, 5).map((result, index) => (
                        <Link to={`/${result._id}/hospitalreview`}
                            key={result._id}
                            className={`px-4 block cursor-pointer border-t-2 border-gray-300 py-4 ${index === selectedIndex
                                ? 'bg-blue-400 text-white'
                                : 'hover:bg-blue-50'
                                }`}
                            onClick={() => {
                                setSearchTerm(result.name);
                                setShowResults(false);
                            }}
                        >
                            <div className='flex gap-3'>
                                <span className='font-bold flex items-center gap-2 text-gray-700'><Building2 /></span>
                                <span className='my-2 text-gray-700 flex flex-col'> <span className='font-bold text-lg'>{result.name}</span> <span className='text-sm text-gray-600'>{result.address}</span></span>
                            </div>
                        </Link>
                    ))}
                </div>
            </div>
            )}
            
            {(showResults || showDocResults) && results.length === 0 && (
                <div className="mt-2 w-full max-w-2xl mx-auto bg-white rounded-lg shadow-lg border border-gray-200 z-10">
                    <div className="px-4 py-3 text-gray-500">
                        No results found
                    </div>
                </div>
            )}
            {showDocResults && results.length > 0 && (
            <div className='mt-2 w-full max-w-2xl mx-auto max-h-80 overflow-y-auto z-10'>
                <div className="bg-white rounded-lg shadow-lg border border-gray-200">
                    {results.slice(0, 5).map((result, index) => (
                        <Link to={`/${result._id}/doctorreview`}
                            key={result._id}
                            className={`px-4 block cursor-pointer border-t-2 border-gray-300 py-4 ${index === selectedIndex
                                ? 'bg-blue-400 text-white'
                                : 'hover:bg-blue-50'
                                }`}
                            onClick={() => {
                                setSearchTerm(result.name);
                                setShowResults(false);
                            }}
                        >
                            <div className='flex gap-3'>
                                <span className='font-bold flex items-center gap-2 text-gray-700'><Stethoscope /></span>
                                <span className='my-2 text-gray-700 flex flex-col'> <span className='font-bold text-lg'>{result.name}</span> <span className='text-sm text-gray-600 flex items-center gap-1'><Building2 className='scale-[.8]' /> {result.hospital?.name}</span></span>
                            </div>
                        </Link>
                    ))}
                </div>
            </div>
            )}
        </div>
    </section>
</div>

                {/* Top Searched Specialties Section */}
                <section className="py-12 bg-gray-50">
                    <div className="max-w-6xl mx-auto px-4">
                        <h2 className="text-3xl font-bold text-center mb-12 text-gray-800">
                            많이 검색되는 진료과
                        </h2>
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                            {topSpecialties.map((specialty, index) => {
                                const IconComponent = specialty.icon;
                                return (
                                    <button
                                        key={specialty.name}
                                        onClick={() => handleSpecialtyClick(specialty)}
                                        className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition-all duration-300 hover:scale-105 group"
                                    >
                                        <div className={`w-12 h-12 ${specialty.color} rounded-lg flex items-center justify-center mb-3 mx-auto group-hover:scale-110 transition-transform duration-300`}>
                                            <IconComponent className="w-6 h-6 text-white" />
                                        </div>
                                        <h3 className="font-semibold text-gray-800 text-sm text-center group-hover:text-green-600 transition-colors duration-300">
                                            {specialty.name}
                                        </h3>
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                </section>

                {/* Your existing sections below */}
                <section className="py-8 md:py-12 px-4 bg-white font-montserrat">
        {/* Main Content */}
        <div className="text-center max-w-2xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-bold md:text-4xl py-2 px-4 rounded-md inline-block">
            다시 오신 것을 환영합니다! <br /> Doctor Haus 가족이 되어주세요
          </h2>
          <p className="mt-4 text-gray-700 px-3 text-sm sm:text-base">
            당신의 이야기와 경험은 대한민국 의료의 새로운 기준이 됩니다
          </p>
          <button className="bg-gradient-to-r from-blue-500 to-indigo-500 text-white px-6 sm:px-8 py-3 sm:py-4 rounded-xl hover:from-blue-600 hover:to-indigo-600 transition-all duration-300 mt-4 shadow-lg hover:shadow-indigo-200 text-base sm:text-lg font-medium">
            <Link to="/register">회원가입</Link>
          </button>
        </div>

        {/* Reasons Section */}
        <div className="grid grid-cols-1 gap-8 mt-10 sm:grid-cols-2 md:grid-cols-3 w-full max-w-6xl mx-auto px-4">
          <div className="text-center p-4 hover:shadow-md transition-shadow duration-300 rounded-lg">
            <img src="/hos1.JPG" alt="Anonymous Evaluations" className="w-36 h-36 sm:w-40 sm:h-40 md:w-48 md:h-48 lg:w-60 lg:h-60 mx-auto rounded-md object-cover" />
            <p className="mt-3 font-medium text-gray-800 flex flex-col">
              <span className="text-sm md:text-base">당신의 평가는 항상 익명으로 처리됩니다</span>
              <span className="text-xs md:text-sm px-2 mt-2 text-gray-500">모든 사용자의 평가는 익명으로 처리되며, 개인정보가 노출되지 않습니다</span>
            </p>
          </div>
          
          <div className="text-center p-4 hover:shadow-md transition-shadow duration-300 rounded-lg">
            <img src="/hos2.JPG" alt="Interactive Reviews" className="w-36 h-36 sm:w-40 sm:h-40 md:w-48 md:h-48 lg:w-60 lg:h-60 mx-auto rounded-md object-cover" />
            <p className="mt-3 font-medium text-gray-800 flex flex-col">
              <span className="text-sm md:text-base">평가에 공감하거나 공감하지 않을수 있습니다</span>
              <span className="text-xs md:text-sm px-2 mt-2 text-gray-500">다른 사용자들이 남긴 평가를 좋아하거나 싫어하며 피드백을 제공하세요</span>
            </p>
          </div>
          
          <div className="text-center p-4 hover:shadow-md transition-shadow duration-300 rounded-lg sm:col-span-2 md:col-span-1">
            <img src="/hos3.JPG" alt="Manage Reviews" className="w-36 h-36 sm:w-40 sm:h-40 md:w-48 md:h-48 lg:w-60 lg:h-60 mx-auto rounded-md object-cover" />
            <p className="mt-3 font-medium text-gray-800 flex flex-col">
              <span className="text-sm md:text-base">평가를 관리하고 수정할수 있습니다</span>
              <span className="text-xs md:text-sm px-2 mt-2 text-gray-500">당신이 제공한 평가를 언제든지 확인하고, 필요에 따라 당신의 의견이 반영되게 합니다</span>
            </p>
          </div>
        </div>
      </section>

      {/* About Us Section */}
      <section className="py-8 md:py-12 bg-white font-montserrat">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <h2 className="text-center text-2xl sm:text-3xl font-bold md:text-4xl">About us</h2>
          <div className="mt-6 space-y-4 text-sm sm:text-base text-justify text-gray-800">
            <p>
              Doctor Haus <span className="font-sans">(닥터하우스)</span>는 환자들이 한국에서 가장 적합한 의사와 의료 서비스를 찾을 수 있도록 다양한 사용자 중심의 서비스를 제공합니다. ...
            </p>
            <p>
              닥터하우스는 이러한 정보의 부재와 기존의 폐쇄적인 의료 정보 체계를 개선하기 위해 탄생했습니다. ...
            </p>
          </div>
        </div>

        <div className="mt-10 md:mt-16 md:mb-4 px-4 flex flex-col md:flex-row items-center justify-center max-w-6xl mx-auto">
          <div className="md:w-1/2 md:pr-8 text-center md:text-left">
            <h3 className="text-xl sm:text-2xl font-bold">Our Mission</h3>
            <p className="mt-4 text-sm sm:text-base text-gray-800">
              병원을 찾는 모든 사람들이 Doctor Haus <span className="font-sans">(닥터하우스)</span>를 통해 올바른 의료 선택을 하고, 투명한 의료 정보에 대한 접근 권리를 보장받을 수 있다고 믿습니다.
            </p>
          </div>

          <div className="mt-8 md:mt-0 w-full sm:w-2/3 md:w-1/3 flex justify-center">
            <img src="/hos4.JPG" alt="Our Mission" className="w-full max-w-xs rounded-lg shadow-lg object-cover" />
          </div>
        </div>
      </section>
            </div>
        </>
    )
}

export default Home