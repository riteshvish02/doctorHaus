import React, { useEffect, useState } from 'react';
import { Star, Clock, Building2, Heart, Users, Sparkles, Armchair as Wheelchair, Stethoscope, Brain, Hash, MapPin, Phone, Mail, Award } from 'lucide-react';
import { fetchSingleHospital, clearError,clearMessage,addHospitalReview } from "../store/actions/hospitalaction"
import { useDispatch, useSelector } from 'react-redux';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { useSnackbar } from 'notistack';
const RatingBox = ({ title, titleKo, value, onChange, icon, description, descriptionKo, error }) => {
  const getBackgroundColor = (rating, currentValue) => {
    if (rating === 1) return currentValue >= 1 ? 'bg-red-500' : 'bg-gray-200';
    if (rating === 2) return currentValue >= 2 ? 'bg-orange-500' : 'bg-gray-200';
    if (rating === 3) return currentValue >= 3 ? 'bg-yellow-500' : 'bg-gray-200';
    if (rating === 4) return currentValue >= 4 ? 'bg-lime-500' : 'bg-gray-200';
    if (rating === 5) return currentValue >= 5 ? 'bg-green-500' : 'bg-gray-200';
  };

  const getRatingText = (value) => {
    if (value === 0) return '';
    if (value === 1) return 'Poor / 나쁨';
    if (value === 2) return 'Fair / 부족';
    if (value === 3) return 'Good / 보통';
    if (value === 4) return 'Very Good / 좋음';
    return 'Excellent / 훌륭함';
  };

  return (
    <div className="bg-white  rounded-xl p-4 shadow-md mb-4 max-w-2xl mx-auto">
      <div className="flex items-center gap-3 mb-3">
        <div className="p-2 bg-blue-50 rounded-lg text-blue-600">{icon}</div>
        <div>
          <div className="flex flex-col">
            <h3 className="font-medium text-gray-800 text-sm">{title}</h3>
            <h4 className="text-gray-600 text-xs">{titleKo}</h4>
          </div>
          {(description || descriptionKo) && (
            <div className="text-gray-500 text-xs">
              <p>{description}</p>
              <p>{descriptionKo}</p>
            </div>
          )}
        </div>
      </div>
      <div className="space-y-2">
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map((rating) => (
            <button
              key={rating}
              type="button"
              onClick={() => onChange(rating)}
              className={`h-8 flex-1 cursor-pointer rounded-md transition-all duration-200 ${getBackgroundColor(rating, value)}`}
            />
          ))}
        </div>
        <div className="flex justify-between items-center">
          <span className="text-xs text-gray-500">1</span>
          <span className="text-sm font-medium text-gray-700">{getRatingText(value)}</span>
          <span className="text-xs text-gray-500">5</span>
        </div>
      </div>
      {error && <p className="text-red-500 text-xs mt-2">{error}</p>}
    </div>
  );
};


const HospitalInfo = () => (

  <div className="bg-white rounded-xl p-6 shadow-md mb-8 max-w-2xl mx-auto">
    <div className="flex items-start gap-6">
      <div className="w-24 h-24 rounded-full bg-blue-50 flex items-center justify-center shrink-0">
        <Building2 className="w-12 h-12 text-blue-500" />
      </div>
      <div className="flex-1">
        <div className="flex items-center gap-2 mb-2">
          <h2 className="text-2xl font-bold text-gray-800">Seoul National University Hospital</h2>
          <Award className="w-5 h-5 text-blue-500" />
        </div>
        <p className="text-gray-600 text-sm mb-4">General Hospital • Established 1885</p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="flex items-center gap-2 bg-gray-50 rounded-full p-2 text-sm">
            <MapPin className="w-4 h-4 text-blue-500" />
            <span className="text-gray-700">101 Daehak-ro, Seoul</span>
          </div>
          <div className="flex items-center gap-2 bg-gray-50 rounded-full p-2 text-sm">
            <Phone className="w-4 h-4 text-blue-500" />
            <span className="text-gray-700">+82-2-2072-2114</span>
          </div>
          <div className="flex items-center gap-2 bg-gray-50 rounded-full p-2 text-sm">
            <Mail className="w-4 h-4 text-blue-500" />
            <span className="text-gray-700">contact@snuh.org</span>
          </div>
          <div className="flex items-center gap-2 bg-gray-50 rounded-full p-2 text-sm">
            <Star className="w-4 h-4 text-yellow-400" />
            <span className="text-gray-700">4.7/5 (1,256 reviews)</span>
          </div>
        </div>
      </div>
    </div>
  </div>
);

function RateHospital() {
  const [formData, setFormData] = useState({
    ratings: {
      overall: 0,
      patientCare: 0,
      waitingTime: 0,
      facilities: 0,
      staffBehavior: 0,
      cleanliness: 0,
      emergencyServices: 0,
      accessibility: 0,
      technology: 0,
      expertise: 0
    },
    comment: '',
  });
  const { enqueueSnackbar } = useSnackbar();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { error, hospital,message } = useSelector(state => state.Hospital)
  const hospitalId = useParams().id;
  const [errors, setErrors] = useState({});
  const [isSubmitted, setIsSubmitted] = useState(false);

  const hashtags = [
    { en: "#ModernFacilities", ko: "#현대적시설" },
    { en: "#ExcellentCare", ko: "#우수한케어" },
    { en: "#CleanEnvironment", ko: "#청결한환경" },
    { en: "#QuickService", ko: "#신속한서비스" },
    { en: "#FriendlyStaff", ko: "#친절한직원" },
    { en: "#AdvancedTechnology", ko: "#첨단기술" },
    { en: "#GoodLocation", ko: "#좋은위치" }
  ];

  const toggleTag = (tag) => {
    setFormData(prev => {
      const newTags = prev.tags.includes(tag)
        ? prev.tags.filter(t => t !== tag)
        : prev.tags.length >= 4
          ? prev.tags
          : [...prev.tags, tag];
      return { ...prev, tags: newTags };
    });
  };

  const validateForm = () => {
    const newErrors = {};

    // Validate ratings
    Object.entries(formData.ratings).forEach(([key, value]) => {
      if (value === 0) {
        newErrors[`ratings.${key}`] = `${key.charAt(0).toUpperCase() + key.slice(1)} rating is required`;
      }
    });

    // Validate comment
    if (formData.comment.length < 10) {
      newErrors.comment = 'Comment must be at least 10 characters';
    }



    return newErrors;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setIsSubmitted(true);
    const newErrors = validateForm();
    setErrors(newErrors);

    if (Object.keys(newErrors).length === 0) {
      console.log('Form submitted successfully:', formData);
      dispatch(addHospitalReview(formData,hospitalId));
      // Handle successful submission
    }
    
  };

  useEffect(() => {
    dispatch(fetchSingleHospital(hospitalId));
  }, [dispatch])

  useEffect(() => {
    if (error) {
      enqueueSnackbar(error, { variant: "error" });
      dispatch(clearError());
    }
    if(message) {
      enqueueSnackbar(message, { variant: "success" });
      dispatch(clearMessage());
      navigate(`/${hospitalId}/hospitalreview`);
    }
  }, [error,message]);
  return (
    <div className="min-h-screen bg-gradient-to-r  from-gray-200/20 to-purple-100 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Rate Your Hospital</h1>
          <h2 className="text-2xl font-bold text-gray-700 mb-2">병원 평가하기</h2>
          <p className="text-gray-600">Your feedback helps improve healthcare services</p>
          <p className="text-gray-600">귀하의 피드백은 의료 서비스 개선에 도움이 됩니다</p>
        </div>

        <HospitalInfo />

        <form onSubmit={handleSubmit} className="space-y-4 max-w-2xl mx-auto">
          
          <RatingBox
            title="Overall Rating"
            titleKo="전체 평가"
            value={formData.ratings.overall}
            onChange={(value) => setFormData(prev => ({
              ...prev,
              ratings: { ...prev.ratings, overall: value }
            }))}
            icon={<Star className="w-4 h-4" />}
            description="How would you rate your overall experience?"
            descriptionKo="전반적인 경험은 어떠셨나요?"
            error={isSubmitted ? errors['ratings.overall'] : null}
          />
          
          <RatingBox
            title="Patient Care"
            titleKo="환자 케어"
            value={formData.ratings.patientCare}
            onChange={(value) => setFormData(prev => ({
              ...prev,
              ratings: { ...prev.ratings, patientCare: value }
            }))}
            icon={<Heart className="w-4 h-4" />}
            error={isSubmitted ? errors['ratings.patientCare'] : null}
          />

          <RatingBox
            title="Waiting Time"
            titleKo="대기 시간"
            value={formData.ratings.waitingTime}
            onChange={(value) => setFormData(prev => ({
              ...prev,
              ratings: { ...prev.ratings, waitingTime: value }
            }))}
            icon={<Clock className="w-4 h-4" />}
            error={isSubmitted ? errors['ratings.waitingTime'] : null}
          />

          <RatingBox
            title="Facilities"
            titleKo="시설"
            value={formData.ratings.facilities}
            onChange={(value) => setFormData(prev => ({
              ...prev,
              ratings: { ...prev.ratings, facilities: value }
            }))}
            icon={<Building2 className="w-4 h-4" />}
            error={isSubmitted ? errors['ratings.facilities'] : null}
          />

          <RatingBox
            title="Staff Behavior"
            titleKo="직원 태도"
            value={formData.ratings.staffBehavior}
            onChange={(value) => setFormData(prev => ({
              ...prev,
              ratings: { ...prev.ratings, staffBehavior: value }
            }))}
            icon={<Users className="w-4 h-4" />}
            error={isSubmitted ? errors['ratings.staffBehavior'] : null}
          />

          <RatingBox
            title="Cleanliness"
            titleKo="청결도"
            value={formData.ratings.cleanliness}
            onChange={(value) => setFormData(prev => ({
              ...prev,
              ratings: { ...prev.ratings, cleanliness: value }
            }))}
            icon={<Sparkles className="w-4 h-4" />}
            error={isSubmitted ? errors['ratings.cleanliness'] : null}
          />

          <RatingBox
            title="Emergency Services"
            titleKo="응급 서비스"
            value={formData.ratings.emergencyServices}
            onChange={(value) => setFormData(prev => ({
              ...prev,
              ratings: { ...prev.ratings, emergencyServices: value }
            }))}
            icon={<Heart className="w-4 h-4" />}
            error={isSubmitted ? errors['ratings.emergencyServices'] : null}
          />

          <RatingBox
            title="Accessibility"
            titleKo="접근성"
            value={formData.ratings.accessibility}
            onChange={(value) => setFormData(prev => ({
              ...prev,
              ratings: { ...prev.ratings, accessibility: value }
            }))}
            icon={<Wheelchair className="w-4 h-4" />}
            error={isSubmitted ? errors['ratings.accessibility'] : null}
          />

          <RatingBox
            title="Technology"
            titleKo="의료 장비"
            value={formData.ratings.technology}
            onChange={(value) => setFormData(prev => ({
              ...prev,
              ratings: { ...prev.ratings, technology: value }
            }))}
            icon={<Stethoscope className="w-4 h-4" />}
            error={isSubmitted ? errors['ratings.technology'] : null}
          />

          <RatingBox
            title="Medical Expertise"
            titleKo="의료 전문성"
            value={formData.ratings.expertise}
            onChange={(value) => setFormData(prev => ({
              ...prev,
              ratings: { ...prev.ratings, expertise: value }
            }))}
            icon={<Brain className="w-4 h-4" />}
            error={isSubmitted ? errors['ratings.expertise'] : null}
          />

          <div className="bg-white rounded-xl p-6 shadow-md">
            <div className="space-y-4">
              <div>
                <label htmlFor="comment" className="block font-medium text-gray-800 mb-1 text-sm">
                  Additional Comments / 추가 의견
                </label>
                <textarea
                  id="comment"
                  rows={4}
                  className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Share your experience... / 귀하의 경험을 공유해주세요..."
                  value={formData.comment}
                  onChange={(e) => setFormData(prev => ({
                    ...prev,
                    comment: e.target.value
                  }))}
                  maxLength={500}
                />
                {isSubmitted && errors.comment && (
                  <p className="text-red-500 text-xs mt-1">{errors.comment}</p>
                )}
                <p className="text-xs text-gray-500 mt-1">
                  {formData.comment.length}/500 characters
                </p>
              </div>
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-blue-500 text-white py-3 px-6 rounded-lg font-medium text-sm hover:bg-blue-600 transition-colors"
          >
            Submit Review / 리뷰 제출
          </button>
        </form>
      </div>
    </div>
  );
}

export default RateHospital;