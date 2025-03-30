import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { fetchSingleDoctor, clearError } from "../store/actions/doctoraction";
import { useDispatch, useSelector } from 'react-redux';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { useSnackbar } from 'notistack';
import { format } from "date-fns";

import {
  ThumbsDown, Flag , 
  Heart, 
  MessageCircle, 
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
  Pill
} from 'lucide-react';

const MOCK_DOCTOR = {
  id: '1',
  name: 'Dr. Sarah Wilson',
  specialty: 'Cardiologist',
  imageUrl: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=300&h=300',
  averageRating: 4.5,
  totalReviews: 128,
  experience: '15+ years',
  location: 'New York Medical Center',
  availability: 'Mon-Fri, 9:00 AM - 5:00 PM',
  phone: '+1 (555) 123-4567',
  email: 'dr.wilson@medical.com',
  website: 'www.drwilson.com',
  patientsServed: '10,000+',
  certifications: ['Board Certified', 'FACC', 'FAHA']
};

const HASHTAGS = [
  "#KindAndCaring",
  "#GreatListener",
  "#ExplainsClearly",
  "#Knowledgeable",
  "#AccurateDiagnosis",
  "#Professional",
  "#Recommended",
  "#Experienced"
];

const AverageData = {
  medicalAccuracy: 0,
  clarityInExplanation: 0,
  communicationSkills: 0,
  punctuality: 0,
  experienceAndExpertise: 0,
};

let AverageRatings = [
  { label: 'Medical Accuracy', icon: Stethoscope, rating: 0 },
  { label: 'Communication', icon: MessageCircle, rating: 0 },
  { label: 'Punctuality', icon: Clock, rating: 0 },
  { label: 'Experience', icon: Brain, rating: 0 }
];

function calculateAvgreviews(doctor) {
  if(doctor.reviews.length > 0 ) {
    doctor.reviews.forEach((review,index) => {
      AverageData['medicalAccuracy'] += review.medicalAccuracy;
      AverageData['clarityInExplanation'] += review.clarityInExplanation;
      AverageData['communicationSkills'] += review.communicationSkills;
      AverageData['punctuality'] += review.punctuality;
      AverageData['experienceAndExpertise'] += review.experienceAndExpertise;
    });
    const length = doctor.reviews.length;
    AverageData['medicalAccuracy'] = (AverageData['medicalAccuracy']/length).toFixed(1);
    AverageData['clarityInExplanation'] = (AverageData['clarityInExplanation']/length).toFixed(1);
    AverageData['communicationSkills'] = (AverageData['communicationSkills']/length).toFixed(1);
    AverageData['punctuality'] = (AverageData['punctuality']/length).toFixed(1);
    AverageData['experienceAndExpertise'] = (AverageData['experienceAndExpertise']/length).toFixed(1);
  }
  
  AverageRatings[0].rating = AverageData['medicalAccuracy'];
  AverageRatings[1].rating = AverageData['clarityInExplanation'];
  AverageRatings[2].rating = AverageData['communicationSkills'];
  AverageRatings[3].rating = AverageData['punctuality'];
}

const RATING_DISTRIBUTION = [
  { rating: 1, count: 0 },
  { rating: 2, count: 0},
  { rating: 3, count: 0 },
  { rating: 4, count: 0 },
  { rating: 5, count: 0 }
];

function CalculateRatingDistribution(reviews){
  console.log(reviews);
  
   reviews.forEach((rating) =>{
     RATING_DISTRIBUTION[rating.rating-1].count++;
   })
}

const sampleReview = {
  courseName: "NSG51",
  date: "Jan 3rd, 2013",
  quality: 5.0,
  difficulty: 2.0,
  hasTextbook: true,
  reviewText: "Mrs. Frederick's is a very good instructor. She presents things in a very clear and organized manner. I was afraid of having her because of part reviews, but after taking this class I see that if you just pay attention and not talk while she is talking..everything is fine!!",
  helpfulCount: 0,
  unhelpfulCount: 0,
};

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
          <span className="w-12 text-sm font-medium">{rating} Star</span>
          <div className="flex-1 h-10 bg-gray-100  overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${(count / total) * 100}%` }}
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

function InfoCard({ icon: Icon, label, value }) {
  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      className="bg-gray-50 border-gray-100 border-2 p-4 rounded-lg shadow-md"
    >
      <div className="flex items-center gap-3">
        <div className="p-2 bg-blue-50 rounded-lg">
          <Icon className="text-blue-500" size={20} />
        </div>
        <div>
          <p className="text-sm text-gray-600">{label}</p>
          <p className="font-semibold">{value}</p>
        </div>
      </div>
    </motion.div>
  );
}

const ReviewCard = ({review}) => {
  return (
    <div className="bg-white mt-3 rounded-lg shadow-md p-6 w-full">
      <div className="flex items-start gap-6">
        <div className="flex flex-col gap-4">
          <div>
            <div className="text-sm text-gray-600 mb-1">QUALITY</div>
            <div className="w-16 h-16 bg-emerald-200 flex items-center justify-center rounded">
              <span className="text-3xl font-bold">{review.rating.toFixed(1)}</span>
            </div>
          </div>
          <div>
            <div className="text-sm text-gray-600 mb-1">EXPERIENCE</div>
            <div className="w-16 h-16 bg-gray-200 flex items-center justify-center rounded">
              <span className="text-3xl font-bold">{review.experienceAndExpertise.toFixed(1)}</span>
            </div>
          </div>
        </div>
        
        <div className="flex-1">
          <div className="flex justify-between items-start mb-4">
          <div className='flex flex-wrap gap-2'>
              {review.hashtags.map((tag, index) =>{
                return <span key={index} className="text-md px-3 py-1 rounded-full bg-black/5 font-bold text-gray-900">{tag}</span>;
              })}
            </div>
            <span className="text-sm text-gray-600 whitespace-nowrap">{format(new Date(review.createdAt), "PPpp")}</span>
          </div>
          
          <p className="text-gray-700 min-h-[15vh] mb-4">{review.comment}</p>
          
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-600">Helpful</span>
              <button className="flex items-center gap-1 hover:text-blue-600">
                <ThumbsUp size={18} />
                <span>{}</span>
              </button>
              <button className="flex items-center gap-1 hover:text-blue-600">
                <ThumbsDown size={18} />
                <span>{}</span>
              </button>
            </div>
            <div className="flex items-center gap-2">
              <button className="p-2 hover:bg-gray-100 rounded-full">
                <Share2 size={18} />
              </button>
              <button className="p-2 hover:bg-gray-100 rounded-full">
                <Flag size={18} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};


function Doctorreview() {
  const [selectedCriteria, setSelectedCriteria] = useState(null);
  const [isLiked, setIsLiked] = useState(false);
  const { enqueueSnackbar } = useSnackbar();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { error, doctor } = useSelector(state => state.Doctor);

  if(doctor) {
    calculateAvgreviews(doctor);
    CalculateRatingDistribution(doctor.reviews);
  }

  const doctorId = useParams().id;
  
  useEffect(() => {
    dispatch(fetchSingleDoctor(doctorId));
  }, [dispatch]);

  useEffect(() => {
    if(error) {
      enqueueSnackbar(error, { variant: "error" });
      dispatch(clearError());
      navigate('/');
    }
  }, [error]);

  return doctor && (
    <div className="min-h-screen inset-0 bg-gradient-to-r from-gray-200/20 to-purple-100">
     
      <div className="max-w-5xl mx-auto p-6">
        {/* Doctor Profile Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-xl shadow-lg p-6 mb-6"
        >
          <div className="flex flex-col md:flex-row gap-6">
            <motion.img
              whileHover={{ scale: 1.05 }}
              src={MOCK_DOCTOR.imageUrl}
              alt={MOCK_DOCTOR.name}
              className="w-40 h-40 rounded-xl object-cover shadow-lg"
            />
            <div className="flex-1">
              <div className="flex items-start justify-between">
                <div>
                  <h1 className="text-3xl font-bold text-gray-900">{doctor.name}</h1>
                  <div className="flex items-center gap-2 mt-1">
                    <Stethoscope className="text-blue-500" size={18} />
                    <p className="text-blue-600 font-medium">{doctor.specialty.join(', ')}</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <motion.button
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setIsLiked(!isLiked)}
                    className={`p-2 rounded-lg transition-colors ${
                      isLiked ? 'bg-red-50 text-red-500' : 'bg-black/4 text-gray-500'
                    }`}
                  >
                    <Heart className={isLiked ? 'fill-current' : ''} size={24} />
                  </motion.button>
                  <motion.button
                    whileTap={{ scale: 0.95 }}
                    className="p-2 bg-black/4 text-gray-500 rounded-lg"
                  >
                    <Share2 size={24} />
                  </motion.button>
                </div>
              </div>

              <div className="flex justify-center flex-col gap-2 mt-4">
                <span className="text-gray-600 text-xl">
                  <span className='text-4xl font-bold'>{doctor.rating.toFixed(1)}</span>/5 <span className='text-gray-800 text-sm'>Overall Quality Based on {doctor.reviews.length} ratings</span>
                </span>
                <StarRating rating={doctor.rating} />
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
                <InfoCard icon={Award} label="Experience" value={doctor.experience} />
                <InfoCard icon={Users} label="Patients" value={doctor.patientsHandled + "+"} />
                <InfoCard icon={MapPin} label="Location" value={`${doctor.state},${doctor.country}`} />
                <InfoCard icon={Calendar} label="Availability" value={doctor.availability} />
              </div>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="mt-6 w-full md:w-auto px-12 py-3 bg-blue-500 text-white rounded-xl font-medium flex items-center justify-center gap-2 hover:bg-blue-600 transition-colors"
              >
                <Link to={`/${doctorId}/ratedoctor`}>Write Review</Link>
              </motion.button>
            </div>
          </div>
        </motion.div>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Rating Distribution */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-white rounded-xl shadow-lg p-6"
          >
            <h2 className="text-xl font-semibold mb-6">Rating Distribution</h2>
            <RatingDistribution ratings={RATING_DISTRIBUTION} total={doctor.reviews.length} />
          </motion.div>

          {/* Evaluation Criteria */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-white rounded-xl shadow-lg p-6"
          >
            <h2 className="text-xl font-semibold mb-6">Average Ratings</h2>
            <div className="space-y-4">
              {AverageRatings.map((criteria) => (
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

        {/* Certifications & Tags */}
        <div className="grid md:grid-cols-2 gap-6 mt-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-xl shadow-lg p-6"
          >
            <h2 className="text-xl font-semibold mb-4">Certifications</h2>
            <div className="space-y-3">
              {doctor.certifications.map((cert, index) => (
                <motion.div
                  key={cert}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="flex items-center gap-3 p-3 bg-green-50 rounded-lg"
                >
                  <CheckCircle2 className="text-green-500" size={20} />
                  <span className="font-medium text-green-700">{cert}</span>
                </motion.div>
              ))}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-xl shadow-lg p-6"
          >
            <h2 className="text-xl font-semibold mb-4">Common Tags</h2>
            <div className="flex flex-wrap gap-2">
              {HASHTAGS.map((tag, index) => (
                <motion.span
                  key={tag}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.05 }}
                  whileHover={{ scale: 1.05 }}
                  className="px-4 py-2 bg-blue-50 text-blue-600 rounded-full text-sm font-medium cursor-pointer hover:bg-blue-100 transition-colors"
                >
                  {tag}
                </motion.span>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Additional Information Cards */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white p-4 rounded-xl shadow-lg"
          >
            <div className="flex items-center gap-3">
              <div className="p-3 bg-green-100 rounded-lg">
                <Clock3 className="text-green-600" size={24} />
              </div>
              <div>
                <p className="text-sm text-gray-600">Response Time</p>
                <p className="text-lg font-semibold">Within 24hrs</p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white p-4 rounded-xl shadow-lg"
          >
            <div className="flex items-center gap-3">
              <div className="p-3 bg-blue-100 rounded-lg">
                <Building2 className="text-blue-600" size={24} />
              </div>
              <div>
                <p className="text-sm text-gray-600">Hospital Affiliations</p>
                <p className="text-lg font-semibold">3 Major Hospitals</p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white p-4 rounded-xl shadow-lg"
          >
            <div className="flex items-center gap-3">
              <div className="p-3 bg-purple-100 rounded-lg">
                <Languages className="text-purple-600" size={24} />
              </div>
              <div>
                <p className="text-sm text-gray-600">Languages</p>
                <p className="text-lg font-semibold">English, Spanish</p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white p-4 rounded-xl shadow-lg"
          >
            <div className="flex items-center gap-3">
              <div className="p-3 bg-orange-100 rounded-lg">
                <GraduationCap className="text-orange-600" size={24} />
              </div>
              <div>
                <p className="text-sm text-gray-600">Education</p>
                <p className="text-lg font-semibold">Harvard Medical</p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Specializations */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-xl shadow-lg p-6 mt-6"
        >
          <h2 className="text-xl font-semibold mb-4">Specializations</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              { icon: Microscope, label: "Clinical Research", count: "50+ Studies" },
              { icon: Brain, label: "Neurological Cases", count: "1000+" },
              { icon: Pill, label: "Treatment Plans", count: "2000+" }
            ].map((spec, index) => (
              <motion.div
                key={spec.label}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg"
              >
                <div className="p-3 bg-blue-100 rounded-lg">
                  <spec.icon className="text-blue-600" size={24} />
                </div>
                <div>
                  <p className="font-medium">{spec.label}</p>
                  <p className="text-sm text-gray-600">{spec.count}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
        <div className='mt-6 p-10 bg-black/4'>
          <h2 className="text-xl font-semibold mb-4">Reviews</h2>
          {doctor.reviews.map((review) =>{
            return <ReviewCard key={review._id} review={review} />
          })}
        </div>
      </div>
    </div>
  );
}

export default Doctorreview;
