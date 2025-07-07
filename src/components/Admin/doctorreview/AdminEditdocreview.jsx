import React, { useEffect, useState } from "react";
import {
  Star,
  Clock,
  Stethoscope,
  MessageSquare,
  Brain,
  Hash,
  User,
  MapPin,
  Award,
  Briefcase,
  ThumbsUp,
  RefreshCw,
  ArrowLeft,
} from "lucide-react";
import {
  fetchSingleDoctor,
  clearDocError,
  clearDocMessage,
  updateAdminDoctorReview,
} from "../../../store/actions/doctoraction";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useSnackbar } from "notistack";
import Sidebar from "../Sidebar";

const RatingBox = ({
  title,
  titleKo,
  value,
  onChange,
  icon,
  description,
  descriptionKo,
  error,
  required = false,
}) => {
  const getBackgroundColor = (rating, currentValue) => {
    if (rating === 1) return currentValue >= 1 ? "bg-red-500" : "bg-gray-200";
    if (rating === 2)
      return currentValue >= 2 ? "bg-orange-500" : "bg-gray-200";
    if (rating === 3)
      return currentValue >= 3 ? "bg-yellow-500" : "bg-gray-200";
    if (rating === 4) return currentValue >= 4 ? "bg-lime-500" : "bg-gray-200";
    if (rating === 5) return currentValue >= 5 ? "bg-green-500" : "bg-gray-200";
  };

  const getRatingText = (value) => {
    if (value === 0) return "";
    if (value === 1) return "Poor / 나쁨";
    if (value === 2) return "Fair / 부족";
    if (value === 3) return "Good / 보통";
    if (value === 4) return "Very Good / 좋음";
    return "Excellent / 훌륭함";
  };

  return (
    <div className="bg-white rounded-xl p-4 shadow-md mb-4 max-w-2xl mx-auto">
      <div className="flex items-center gap-3 mb-2">
        <div className="p-2 bg-blue-50 rounded-lg scale-[1.5] mr-3 text-blue-600">
          {icon}
        </div>
        <div className="flex-1">
          <div className="flex flex-col">
            <div className="flex items-center">
              <h3 className="font-medium text-gray-800 text-md">{title}</h3>
              {required && <span className="ml-1 text-red-500">*</span>}
            </div>
            <h4 className="text-gray-600 text-md">{titleKo}</h4>
          </div>
          {(description || descriptionKo) && (
            <div className="text-gray-500 text-sm mt-1">
              <p>{description}</p>
              <p>{descriptionKo}</p>
            </div>
          )}
        </div>
      </div>
      <div className="space-y-2">
        <div className="flex gap-1 w-full max-w-md mt-4 mx-auto">
          {[1, 2, 3, 4, 5].map((rating) => (
            <button
              key={rating}
              type="button"
              onClick={() => onChange(rating)}
              className={`h-8 flex-1 cursor-pointer rounded-lg transition-all duration-200 ${getBackgroundColor(
                rating,
                value
              )}`}
            />
          ))}
        </div>
        <div className="flex justify-between w-full max-w-md items-center mx-auto">
          <span className="text-xs text-gray-500">1</span>
          <span className="text-sm font-medium text-gray-700">
            {getRatingText(value)}
          </span>
          <span className="text-xs text-gray-500">5</span>
        </div>
      </div>
      {error && <p className="text-red-500 text-xs mt-2">{error}</p>}
    </div>
  );
};

const HashtagButton = ({ tag, tagKo, selected, onClick, disabled }) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    className={`px-4 py-1.5 rounded-full text-xs font-medium transition-all duration-200 ${
      selected
        ? "bg-blue-500 text-white"
        : disabled
        ? "bg-gray-100 text-gray-400 cursor-not-allowed"
        : "bg-gray-100 text-gray-700 hover:bg-gray-200"
    }`}
  >
    <div className="flex flex-col items-center">
      <span>{tag}</span>
      <span className="text-[10px]">{tagKo}</span>
    </div>
  </button>
);

const DoctorInfo = ({ doctor }) => (
  <div className="bg-white rounded-xl p-6 shadow-md mb-6 max-w-2xl mx-auto">
    <div className="flex items-start gap-6">
      <div className="w-20 h-20 rounded-full bg-blue-50 flex items-center justify-center shrink-0">
        <User className="w-10 h-10 text-blue-500" />
      </div>
      <div className="flex-1">
        <div className="flex items-center gap-2 mb-1">
          <h2 className="text-xl font-bold text-gray-800">{doctor.name}</h2>
          <Award className="w-5 h-5 text-blue-500" />
        </div>
        <p className="text-gray-600 text-sm mb-3">
          {doctor.specialty.join(", ")} specialist • {doctor.experience} years
          experience
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          <div className="flex items-center gap-2 bg-gray-50 rounded-full p-2 text-sm">
            <MapPin className="w-4 h-4 text-blue-500" />
            <span className="text-gray-700">
              {doctor.hospital.name}, {doctor.country}
            </span>
          </div>

          <div className="flex items-center gap-2 bg-gray-50 rounded-full p-2 text-sm">
            <Star className="w-4 h-4 text-yellow-400" />
            <span className="text-gray-700">
              {doctor.rating}/5 ({doctor.reviews.length} reviews)
            </span>
          </div>
        </div>
      </div>
    </div>
  </div>
);

function AdminEditdocreview() {
  const [formData, setFormData] = useState({
    ratings: {
      overall: 0,
      doctorAttitude: 0,
      consultationTime: 0,
      waitingTime: 0,
      willingness: 0,
    },
    comments: "",
    tags: [],
  });

  const [errors, setErrors] = useState({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const { enqueueSnackbar } = useSnackbar();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { error, doctor, message } = useSelector((state) => state.Doctor);
  const { user } = useSelector((state) => state.User);

  const doctorId = useParams().id;
  const reviewId = useParams().reviewId;

  const hashtags = [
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

  // Find the review to edit from user's reviews
  useEffect(() => {
    
    if (doctor && doctor.reviews && reviewId) {
      const reviewToEdit = doctor.reviews.find(
        (review) => review._id === reviewId
      );

      if (reviewToEdit) {
        setFormData({
          ratings: {
            overall: reviewToEdit.ratings.overall || 0,
            doctorAttitude: reviewToEdit.ratings.doctorAttitude || 0,
            consultationTime: reviewToEdit.ratings.consultationTime || 0,
            waitingTime: reviewToEdit.ratings.waitingTime || 0,
            willingness: reviewToEdit.ratings.willingness || 0,
          },
          // Handle multiple potential formats for comments
          comments:
            reviewToEdit.comment ||
            reviewToEdit.comments ||
            (reviewToEdit.comments && reviewToEdit.comments.en) ||
            "",
          // Map hashtags correctly from the database
          tags: reviewToEdit.hashtags || reviewToEdit.tags || [],
        });
      } else {
        enqueueSnackbar("Review not found", { variant: "error" });
      }
      setIsLoading(false);
    }
  }, [user, reviewId,doctor]);

  const toggleTag = (tag) => {
    setFormData((prev) => {
      const newTags = prev.tags.includes(tag)
        ? prev.tags.filter((t) => t !== tag)
        : prev.tags.length >= 4
        ? prev.tags
        : [...prev.tags, tag];
      return { ...prev, tags: newTags };
    });
  };

  const validateForm = () => {
      const newErrors = {};
  
      // Required fields validation
      if (formData.ratings.overall === 0) {
        newErrors["ratings.overall"] =
          "Overall evaluation is required / 종합 평가는 필수입니다";
      }
  
      if (formData.ratings.willingness === 0) {
        newErrors["ratings.willingness"] =
          "Willingness to revisit is required / 재방문 의사는 필수입니다";
      }
  
      // Optional but recommended fields validation
      if (formData.ratings.doctorAttitude === 0) {
        newErrors["ratings.doctorAttitude"] =
          "Doctor's attitude rating is recommended / 의사 태도 평가를 권장합니다";
      }
  
      if (formData.ratings.consultationTime === 0) {
        newErrors["ratings.consultationTime"] =
          "Consultation time rating is recommended / 진료 시간 평가를 권장합니다";
      }
  
      if (formData.ratings.waitingTime === 0) {
        newErrors["ratings.waitingTime"] =
          "Waiting time rating is recommended / 대기 시간 평가를 권장합니다";
      }
  
      // Comments validation - encourage but don't require
      if (!formData.comments.trim()) {
        newErrors["comments"] =
          "Additional comments help other patients / 추가 의견은 다른 환자들에게 도움이 됩니다";
      } else if (formData.comments.trim().length < 10) {
        newErrors["comments"] =
          "Please provide more detailed comments (minimum 10 characters) / 더 자세한 의견을 제공해주세요 (최소 10자)";
      }
  
      // Tags validation - encourage at least one tag
      if (formData.tags.length === 0) {
        newErrors["tags"] =
          "Please select at least one tag to help categorize your experience / 경험을 분류하는 데 도움이 되도록 최소 하나의 태그를 선택해주세요";
      }
  
      return newErrors;
    };
  
    const handleSubmit = (e) => {
      e.preventDefault();
      setIsSubmitted(true);
      const newErrors = validateForm();
      setErrors(newErrors);
  
      // Check if there are any critical errors (required fields)
      const criticalErrors = Object.keys(newErrors).filter(key => 
        key.includes('overall') || key.includes('willingness')
      );
  
      if (criticalErrors.length === 0) {
        
        // Format the data according to what the backend expects
        const reviewData = {
          ratings: formData.ratings,
          comments: formData.comments,
          hashtags: formData.tags
        };
        
        dispatch(updateAdminDoctorReview(reviewData, reviewId, navigate));
      } else {
        // Scroll to first error
        const firstErrorElement = document.querySelector('.text-red-500');
        if (firstErrorElement) {
          firstErrorElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }
    };

  useEffect(() => {
    dispatch(fetchSingleDoctor(doctorId));
  }, [dispatch, doctorId]);

  useEffect(() => {
    if (error) {
      enqueueSnackbar(error, { variant: "error" });
      dispatch(clearDocError());
    }
    if (message) {
      enqueueSnackbar(message, { variant: "success" });
      dispatch(clearDocMessage());
    }
  }, [error, message, dispatch, enqueueSnackbar, navigate, doctorId]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Loading review data...</p>
      </div>
    );
  }

  return (
    doctor && (
      <>
        <div className="h-screen flex ">
          <Sidebar />
          <div className="flex-1 flex flex-col ">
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
            <div  style={{
              scrollbarWidth: "none", // Firefox
              msOverflowStyle: "none", // IE/Edge
            }}
            className="w-[60%] max-md:w-full mx-auto h-[80vh]   overflow-y-scroll">

            <div className="max-w-4xl mx-auto">
              <div className="text-center mb-6">
                <h1 className="text-2xl font-bold text-gray-900 mb-1">
                  Update Your Doctor Rating
                </h1>
                <h2 className="text-xl font-bold text-gray-700 mb-2">
                  의사 평가 수정하기
                </h2>
                <p className="text-gray-600 text-sm">
                  Edit your feedback to improve healthcare services
                </p>
                <p className="text-gray-600 text-sm">
                  의료 서비스 개선을 위해 피드백을 수정하세요
                </p>
              </div>

              <DoctorInfo doctor={doctor} />

              <form
                onSubmit={handleSubmit}
                className="space-y-4 max-w-2xl mx-auto"
              >
                <RatingBox
                  title="Overall Evaluation"
                  titleKo="종합 평가"
                  value={formData.ratings.overall}
                  onChange={(value) =>
                    setFormData((prev) => ({
                      ...prev,
                      ratings: { ...prev.ratings, overall: value },
                    }))
                  }
                  icon={<Star className="w-4 h-4" />}
                  description="How would you rate your overall experience with the doctor?"
                  descriptionKo="이 의사와의 전반적인 경험을 어떻게 평가하시겠습니까?"
                  error={isSubmitted ? errors["ratings.overall"] : null}
                  required={true}
                />

                <RatingBox
                  title="Doctor's Attitude"
                  titleKo="의사 태도"
                  value={formData.ratings.doctorAttitude}
                  onChange={(value) =>
                    setFormData((prev) => ({
                      ...prev,
                      ratings: { ...prev.ratings, doctorAttitude: value },
                    }))
                  }
                  icon={<ThumbsUp className="w-4 h-4" />}
                  description="Was the doctor's attitude respectful and kind during your visit?"
                  descriptionKo="진료 중 의사의 태도는 존중하고 친절했나요?"
                  error={null}
                />

                <RatingBox
                  title="Sufficient Consultation Time"
                  titleKo="진료시간의 충분성"
                  value={formData.ratings.consultationTime}
                  onChange={(value) =>
                    setFormData((prev) => ({
                      ...prev,
                      ratings: { ...prev.ratings, consultationTime: value },
                    }))
                  }
                  icon={<MessageSquare className="w-4 h-4" />}
                  description="Did the doctor provide enough time and clear explanations during the consultation?"
                  descriptionKo="의사가 충분한 시간을 들여 명확히 설명해주었나요?"
                  error={null}
                />

                <RatingBox
                  title="Waiting Time"
                  titleKo="대기 시간"
                  value={formData.ratings.waitingTime}
                  onChange={(value) =>
                    setFormData((prev) => ({
                      ...prev,
                      ratings: { ...prev.ratings, waitingTime: value },
                    }))
                  }
                  icon={<Clock className="w-4 h-4" />}
                  description="Did the doctor start your consultation close to the reserved time?"
                  descriptionKo="예약한 시간에 맞춰 진료가 시작되었나요?"
                  error={null}
                />

                <RatingBox
                  title="Willingness to Revisit"
                  titleKo="재방문의사"
                  value={formData.ratings.willingness}
                  onChange={(value) =>
                    setFormData((prev) => ({
                      ...prev,
                      ratings: { ...prev.ratings, willingness: value },
                    }))
                  }
                  icon={<RefreshCw className="w-4 h-4" />}
                  description="Would you choose to visit this doctor again in the future?"
                  descriptionKo="향후 이 의사를 다시 방문하고 싶나요?"
                  error={null}
                />

                <div className="bg-white rounded-xl p-6 shadow-md mb-4">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="p-2 bg-blue-50 rounded-lg text-blue-600">
                      <Hash className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="font-medium text-gray-800 text-sm">
                        Add Tags (Select up to 4)
                      </h3>
                      <h4 className="font-medium text-gray-600 text-xs">
                        태그 추가 (최대 4개)
                      </h4>
                      <p className="text-xs text-gray-500">
                        {4 - formData.tags.length} tags remaining /{" "}
                        {4 - formData.tags.length}개 선택 가능
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {hashtags.map((tag) => (
                      <HashtagButton
                        key={tag.en}
                        tag={tag.en}
                        tagKo={tag.ko}
                        selected={formData.tags.includes(tag.en)}
                        onClick={() => toggleTag(tag.en)}
                        disabled={
                          !formData.tags.includes(tag.en) &&
                          formData.tags.length >= 4
                        }
                      />
                    ))}
                  </div>
                </div>

                <div className="bg-white rounded-xl p-6 shadow-md">
                  <div>
                    <label
                      htmlFor="comments"
                      className="block font-medium text-gray-800 mb-1 text-sm"
                    >
                      Additional Comments / 추가 의견
                    </label>
                    <textarea
                      id="comments"
                      rows={4}
                      className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Share your experience in English or Korean... / 영어나 한국어로 경험을 공유해주세요..."
                      value={formData.comments}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          comments: e.target.value,
                        }))
                      }
                      maxLength={500}
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      {formData.comments.length}/500 characters
                    </p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <button
                    type="button"
                    onClick={() => navigate(`/${doctorId}/doctorreview`)}
                    className="w-full bg-gray-500 text-white py-3 px-6 rounded-lg font-medium text-sm hover:bg-gray-600 transition-colors"
                  >
                    Cancel / 취소
                  </button>
                  <button
                    type="submit"
                    className="w-full bg-blue-500 text-white py-3 px-6 rounded-lg font-medium text-sm hover:bg-blue-600 transition-colors"
                  >
                    Update Review / 리뷰 수정
                  </button>
                </div>
              </form>
            </div>
            </div>
          </div>
        </div>
      </>
    )
  );
}

export default AdminEditdocreview;
