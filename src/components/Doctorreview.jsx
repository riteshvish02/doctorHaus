import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { fetchSingleDoctor, clearDocError, clearDocMessage } from "../store/actions/doctoraction";
import { useDispatch, useSelector } from 'react-redux';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { useSnackbar } from 'notistack';
import { format } from "date-fns";
import { 
  savedDoctorProfile, 
  clearUserError, 
  clearUserMessage,
  likeDoctorReview // Added the new action
} from '../store/actions/useraction';
import {
  ThumbsDown, Flag, 
  Heart, 
  MessageSquare, 
  Clock, 
  Brain, 
  Stethoscope,
  ThumbsUp,
  Share2,
  Award,
  Calendar,
  MapPin,
  Phone,
  Mail,
  Globe,
  Users,
  Star,
  TrendingUp,
  CheckCircle2,
  Clock3,
  Building2,
  GraduationCap,
  Languages,
  Microscope,
  Pill,
  Bookmark,
  RefreshCw,
  User
} from 'lucide-react';
import Nav from './Nav';

// Updated hashtags to match the new rating form with Korean translations
const HASHTAGS = [
  { en: "#KindAndCaring", ko: "#친절함" },
  { en: "#GreatListener", ko: "#경청" },
  { en: "#ExplainsClearly", ko: "#명확한설명" },
  { en: "#Patient", ko: "#인내심" },
  { en: "#Understanding", ko: "#이해심" },
  { en: "#Knowledgeable", ko: "#전문성" },
  { en: "#AccurateDiagnosis", ko: "#정확한진단" },
  { en: "#RushedAppointments", ko: "#빠른진료" },
  { en: "#ToughButEffective", ko: "#까다롭지만효과적" },
  { en: "#CouldBeMoreAttentive", ko: "#더집중필요" },
  { en: "#ConfusingExplanation", ko: "#혼란스러운설명" },
  { en: "#Late", ko: "#지각" },
  { en: "#PoorCommunication", ko: "#소통부족" },
];

function calculateAvgReviews(reviews) {
  if (!reviews || reviews.length === 0) {
    return {
      averageData: {
        overall: 0,
        doctorAttitude: 0,
        consultationTime: 0,
        waitingTime: 0,
        willingness: 0,
      },
      averageRatings: [
        { 
          label: 'Overall Rating',
          labelKo: '종합 평가', 
          icon: Star, 
          rating: 0 
        },
        { 
          label: 'Doctor\'s Attitude',
          labelKo: '의사 태도', 
          icon: ThumbsUp, 
          rating: 0 
        },
        { 
          label: 'Consultation Time',
          labelKo: '진료시간의 충분성', 
          icon: MessageSquare, 
          rating: 0 
        },
        { 
          label: 'Waiting Time',
          labelKo: '대기 시간', 
          icon: Clock, 
          rating: 0 
        },
        { 
          label: 'Willingness to Revisit',
          labelKo: '재방문의사', 
          icon: RefreshCw, 
          rating: 0 
        }
      ]
    };
  }
  
  const averageData = {
    overall: 0,
    doctorAttitude: 0,
    consultationTime: 0,
    waitingTime: 0,
    willingness: 0,
  };
  
  reviews.forEach((review) => {
    if (review.ratings) {
      averageData.overall += review.ratings.overall || 0;
      averageData.doctorAttitude += review.ratings.doctorAttitude || 0;
      averageData.consultationTime += review.ratings.consultationTime || 0;
      averageData.waitingTime += review.ratings.waitingTime || 0;
      averageData.willingness += review.ratings.willingness || 0;
    }
  });
  
  const length = reviews.length;
  Object.keys(averageData).forEach(key => {
    averageData[key] = (averageData[key] / length).toFixed(1);
  });
  
  return {
    averageData,
    averageRatings: [
      { 
        label: 'Overall Rating', 
        labelKo: '종합 평가',
        icon: Star, 
        rating: averageData.overall 
      },
      { 
        label: 'Doctor\'s Attitude', 
        labelKo: '의사 태도',
        icon: ThumbsUp, 
        rating: averageData.doctorAttitude 
      },
      { 
        label: 'Consultation Time',
        labelKo: '진료시간의 충분성', 
        icon: MessageSquare, 
        rating: averageData.consultationTime 
      },
      { 
        label: 'Waiting Time',
        labelKo: '대기 시간', 
        icon: Clock, 
        rating: averageData.waitingTime 
      },
      { 
        label: 'Willingness to Revisit',
        labelKo: '재방문의사', 
        icon: RefreshCw, 
        rating: averageData.willingness 
      }
    ]
  };
}

function calculateRatingDistribution(reviews) {
  const distribution = [
    { rating: 1, count: 0 },
    { rating: 2, count: 0 },
    { rating: 3, count: 0 },
    { rating: 4, count: 0 },
    { rating: 5, count: 0 }
  ];
  
  if (reviews && reviews.length > 0) {
    reviews.forEach((review) => {
      if (review.ratings && review.ratings.overall) {
        const rating = review.ratings.overall;
        if (rating >= 1 && rating <= 5) {
          distribution[Math.floor(rating) - 1].count++;
        }
      }
    });
  }
  
  return distribution;
}

function StarRating({ rating, size = 20 }) {
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((index) => (
        <Star
          key={index}
          size={size}
          className={`${
            rating >= index ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'
          }`}
        />
      ))}
    </div>
  );
}

function RatingDistribution({ ratings, total }) {
  return (
    <div className="space-y-3">
      {ratings.map(({ rating, count }) => (
        <motion.div
          key={rating}
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex items-center gap-3"
        >
          <span className="w-24 text-sm font-medium">
            {rating} Star / 별점
          </span>
          <div className="flex-1 h-10 bg-gray-100 overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${total > 0 ? (count / total) * 100 : 0}%` }}
              transition={{ duration: 1, ease: "easeOut" }}
              className="h-full bg-blue-500"
            />
          </div>
          <span className="w-12 text-sm text-right font-medium">{count}</span>
        </motion.div>
      ))}
    </div>
  );
}

// Updated ReviewCard to match the new rating structure with Korean translations
const ReviewCard = ({ review, doctor }) => {
  const dispatch = useDispatch();
  const [isLiked, setIsLiked] = useState(false);
  const user = useSelector((state) => state.User);
  
  useEffect(() => {
    if (user && user.user && user.user.likedReviews) {
      const hasLiked = user.user.likedReviews.includes(review._id);
      setIsLiked(hasLiked);
    }
  }, [user, review._id]);
  
  const handleLikeReview = async() => {
    await dispatch(likeDoctorReview(review._id));
    setIsLiked(!isLiked);
  };
  
  if (!review) return null;
  
  const overallRating = review.ratings?.overall || 0;
  const willingnessRating = review.ratings?.willingness || 0;
  
  return (
    <div className="bg-white mt-3 rounded-lg shadow-md p-4 sm:p-6 w-full">
      <div className="flex flex-col sm:flex-row items-start gap-4 sm:gap-6">
        {/* Rating boxes - now stacked on mobile */}
        <div className="flex flex-row sm:flex-col gap-3 sm:gap-4 w-full sm:w-auto">
          <div className="flex-1 sm:flex-none">
            <div className="text-xs sm:text-sm text-gray-600 mb-1">OVERALL / 종합</div>
            <div className="w-full sm:w-16 h-16 bg-emerald-200 flex items-center justify-center rounded">
              <span className="text-2xl sm:text-3xl font-bold">{overallRating.toFixed(1)}</span>
            </div>
          </div>
          <div className="flex-1 sm:flex-none">
            <div className="text-xs sm:text-sm text-gray-600 mb-1">WILL REVISIT / 재방문</div>
            <div className="w-full sm:w-16 h-16 bg-gray-200 flex items-center justify-center rounded">
              <span className="text-2xl sm:text-3xl font-bold">{willingnessRating.toFixed(1)}</span>
            </div>
          </div>
        </div>
        
        {/* Main content area */}
        <div className="flex-1 w-full">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-3 sm:mb-4">
            <div className='flex flex-wrap gap-1 sm:gap-2'>
              {(review.tags || []).map((tag, index) => {
                const hashtagObj = HASHTAGS.find(h => h.en === tag);
                const koTag = hashtagObj ? hashtagObj.ko : "";
                
                return (
                  <span 
                    key={index} 
                    className="text-xs sm:text-sm px-2 sm:px-3 py-1 rounded-full bg-black/5 font-medium sm:font-bold text-gray-900"
                  >
                    {tag}
                    {koTag && <span className="text-xs block">{koTag}</span>}
                  </span>
                );
              })}
            </div>
            <span className="text-xs sm:text-sm text-gray-600 whitespace-nowrap">
              {review.createdAt ? format(new Date(review.createdAt), "PPpp") : "Date unavailable"}
            </span>
          </div>
          
          <p className="text-sm sm:text-base text-gray-700 bg-gray-50 rounded-md p-3 min-h-[10vh] sm:min-h-[15vh] mb-3 sm:mb-4">
            {review.comments || "No comment provided / 의견이 없습니다"}
          </p>
          
          {/* Action buttons - responsive layout */}
          <div className="flex flex-col xs:flex-row justify-between items-start xs:items-center gap-3">
            <div className="flex items-center gap-2 sm:gap-4">
              <span className="text-xs sm:text-sm text-gray-600">Helpful / 도움됨</span>
              <button 
                className={`flex items-center gap-1 hover:text-blue-600 ${isLiked ? 'text-blue-600' : ''}`}
                onClick={handleLikeReview}
              >
                <ThumbsUp size={16} className={isLiked ? 'fill-blue-600' : ''} />
                <span className="text-sm">{review.likes?.length || 0}</span>
              </button>
            </div>
            
            <div className="flex items-center gap-1 sm:gap-2">
              <button className="p-1 sm:p-2 hover:bg-gray-100 rounded-full">
                <Flag size={16} />
                <span className="ml-1 text-xs sm:text-sm hidden sm:inline">Report</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
function DoctorReview() {
  const [selectedCriteria, setSelectedCriteria] = useState(null);
  const [isLiked, setIsLiked] = useState(false);
  const [isLikedreview, setIsLikedreview] = useState(false);
  const [averageRatings, setAverageRatings] = useState([]);
  const [ratingDistribution, setRatingDistribution] = useState([]);
  const { enqueueSnackbar } = useSnackbar();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { error, doctor, loading } = useSelector(state => state.Doctor);
  const user = useSelector((state) => state.User);
  const doctorId = useParams().id;
  
  useEffect(() => {
    dispatch(fetchSingleDoctor(doctorId));
  }, [dispatch, doctorId]);

  useEffect(() => {
    if (user && user.user && user.user.savedDoctors && doctor) {
      // Check if the current doctor ID exists in the user's savedDoctors array
      const isAlreadySaved = user.user.savedDoctors.some(
        savedDoc => savedDoc._id === doctor._id || savedDoc === doctor._id
      );
      setIsLiked(isAlreadySaved);
    }
    
    
    

  }, [user, doctor]);


  useEffect(() => {
    if (error) {
      enqueueSnackbar(error, { variant: "error" });
      dispatch(clearDocError());
      navigate('/');
    } else if(user.error){
      enqueueSnackbar(user.error, { variant: "error" });
      dispatch(clearUserError());
    } else if(user.message){
      enqueueSnackbar(user.message, { variant: "success" });
      dispatch(clearUserMessage());
    }
  }, [error, user.error, user.message, enqueueSnackbar, dispatch, navigate]);
  
  useEffect(() => {
    if (doctor && doctor.reviews) {
      const { averageRatings: ratings } = calculateAvgReviews(doctor.reviews);
      setAverageRatings(ratings);
      setRatingDistribution(calculateRatingDistribution(doctor.reviews));
    }
  }, [doctor]);

  const handleSaved = (id) => {
    setIsLiked(!isLiked);
    dispatch(savedDoctorProfile(id));
  };
  
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-xl font-medium">Loading doctor information... / 의사 정보를 불러오는 중...</p>
      </div>
    );
  }
  
  if (!doctor) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-xl font-medium">Doctor information not available / 의사 정보를 찾을 수 없습니다</p>
      </div>
    );
  }

  return (
    <>
      <Nav/>
      <div className="min-h-screen inset-0 bg-gradient-to-r pt-[18vh] bg-white">
        <div className="max-w-5xl mx-auto p-6">
          {/* Doctor Profile Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-xl shadow-lg p-6 mb-6 border border-gray-400"
          >
            <div className="flex flex-col md:flex-row gap-6">
              {/* Doctor Image */}
              <div className="w-40 h-40 rounded-xl bg-blue-50 flex items-center justify-center shadow-lg">
                <User className="w-20 h-20 text-blue-500" />
              </div>
              <div className="flex-1">
                <div className="flex items-start justify-between">
                  <div>
  <h1 className="text-3xl font-bold text-gray-900">{doctor.name}</h1>
  <div className="flex items-center gap-2 mt-1">
    <Stethoscope className="text-blue-500" size={18} />
    <p className="text-blue-600 font-medium">
      {Array.isArray(doctor.specialty) ? doctor.specialty.join(', ') : doctor.specialty}
    </p>
  </div>

  {/* Hospital Name */}
  <div className="flex items-center gap-2 mt-2">
    <span className="text-gray-700 font-semibold">Hospital:</span>
    <p className="text-gray-800">{doctor.hospital?.name}</p>
  </div>

  {/* Hospital Address */}
  <div className="flex items-center gap-2">
    <span className="text-gray-700 font-semibold">Address:</span>
    <p className="text-gray-800">{doctor.hospital?.address}</p>
  </div>
</div>

                  <div className="flex gap-2">
                    <motion.button
                      whileTap={{ scale: 0.95 }}
                      onClick={() => handleSaved(doctor._id)}
                      className={`p-2 rounded-lg transition-colors ${
                        isLiked ? 'bg-gray-50 text-gray-700' : 'bg-black/4 text-gray-500'
                      }`}
                    >
                      <Bookmark 
                        className={isLiked ? 'fill-current' : ''} 
                        size={24} 
                      />
                    </motion.button>
                  </div>
                </div>

                <div className="flex justify-center flex-col gap-2 mt-4">
                  <span className="text-gray-600 text-xl">
                    <span className='text-4xl font-bold'>{doctor.rating ? doctor.rating.toFixed(1) : "0.0"}</span>/5 
                    <span className='text-gray-800 text-sm'> 
                      Overall Quality Based on {doctor.reviews ? doctor.reviews.length : 0} ratings
                      <br />
                      <span className='text-xs'>전체 평가 품질 ({doctor.reviews ? doctor.reviews.length : 0}개의 평가 기준)</span>
                    </span>
                  </span>
                  <StarRating rating={doctor.rating || 0} />
                </div>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="mt-6 w-full md:w-auto px-12 py-3 bg-blue-500 text-white rounded-xl font-medium flex items-center justify-center gap-2 hover:bg-blue-600 transition-colors"
                >
                  <Link to={`/${doctorId}/ratedoctor`}>
                    Write Review / 리뷰 작성하기
                  </Link>
                </motion.button>
              </div>
            </div>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-6">
            {/* Rating Distribution */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-white rounded-xl shadow-lg p-6 border border-gray-400"
            >
              <h2 className="text-xl font-semibold mb-2">Rating Distribution</h2>
              <h3 className="text-lg font-medium text-gray-700 mb-6">평가 분포</h3>
              <RatingDistribution 
                ratings={ratingDistribution} 
                total={doctor.reviews ? doctor.reviews.length : 0} 
              />
            </motion.div>

            {/* Evaluation Criteria */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-white rounded-xl shadow-lg p-6 border border-gray-400"
            >
              <h2 className="text-xl font-semibold mb-2">Average Ratings</h2>
              <h3 className="text-lg font-medium text-gray-700 mb-6">평균 평점</h3>
              <div className="space-y-4">
                {averageRatings.map((criteria) => (
                  <motion.div
                    key={criteria.label}
                    whileHover={{ scale: 1.02 }}
                    className={`flex items-center gap-4 p-4 rounded-lg cursor-pointer ${
                      selectedCriteria === criteria.label
                        ? 'bg-blue-50 border border-blue-200'
                        : 'hover:bg-black/4'
                    }`}
                    onClick={() => setSelectedCriteria(criteria.label)}
                  >
                    <criteria.icon className="text-blue-500" size={24} />
                    <div className="flex-1">
                      <div className="font-medium">{criteria.label}</div>
                      <div className="text-sm text-gray-600">{criteria.labelKo}</div>
                      <StarRating rating={criteria.rating} size={16} />
                    </div>
                    <div className="text-lg font-semibold text-blue-600">
                      {criteria.rating}
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>

          {/* Common Tags */}
          <div className="grid md:grid-cols-2 gap-6 mt-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-xl mx-auto shadow-lg p-6 border border-gray-400"
            >
              <h2 className="text-xl font-semibold mb-2">Common Tags</h2>
              <h3 className="text-lg font-medium text-gray-700 mb-4">일반 태그</h3>
              <div className="flex flex-wrap gap-2">
                {HASHTAGS.map((tag, index) => (
                  <motion.span
                    key={tag.en}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: index * 0.05 }}
                    whileHover={{ scale: 1.05 }}
                    className="px-4 py-2 bg-blue-50 text-blue-600 rounded-full text-sm font-medium cursor-pointer hover:bg-blue-100 transition-colors"
                  >
                    <div className="flex flex-col items-center">
                      <span>{tag.en}</span>
                      <span className="text-xs">{tag.ko}</span>
                    </div>
                  </motion.span>
                ))}
              </div>
            </motion.div>
          </div>
          
          {/* Reviews */}
          <div className='mt-6 p-10 bg-black/4'>
            <h2 className="text-xl font-semibold mb-2">Reviews</h2>
            <h3 className="text-lg font-medium text-gray-700 mb-4">리뷰</h3>
            {doctor.reviews && doctor.reviews.length > 0 ? (
              doctor.reviews.map((review) => (
                <ReviewCard key={review._id} review={review} doctor={doctor} />
              ))
            ) : (
              <p className="text-gray-500">No reviews available yet. / 아직 리뷰가 없습니다.</p>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

export default DoctorReview;