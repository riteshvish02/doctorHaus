import React,{ useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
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
  CheckCircle2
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

const RATING_DISTRIBUTION = [
  { rating: 5, count: 75 },
  { rating: 4, count: 32 },
  { rating: 3, count: 12 },
  { rating: 2, count: 6 },
  { rating: 1, count: 3 }
];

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
          <div className="flex-1 h-4 bg-gray-100 rounded-full overflow-hidden">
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
      className="bg-white p-4 rounded-lg shadow-md"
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

function Doctorreview() {
  const [selectedCriteria, setSelectedCriteria] = useState(null);
  const [isLiked, setIsLiked] = useState(false);

  return (
    <div className="min-h-screen bg-gray-50">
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
                  <h1 className="text-3xl font-bold text-gray-900">{MOCK_DOCTOR.name}</h1>
                  <div className="flex items-center gap-2 mt-1">
                    <Stethoscope className="text-blue-500" size={18} />
                    <p className="text-blue-600 font-medium">{MOCK_DOCTOR.specialty}</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <motion.button
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setIsLiked(!isLiked)}
                    className={`p-2 rounded-lg transition-colors ${
                      isLiked ? 'bg-red-50 text-red-500' : 'bg-gray-50 text-gray-500'
                    }`}
                  >
                    <Heart className={isLiked ? 'fill-current' : ''} size={24} />
                  </motion.button>
                  <motion.button
                    whileTap={{ scale: 0.95 }}
                    className="p-2 bg-gray-50 text-gray-500 rounded-lg"
                  >
                    <Share2 size={24} />
                  </motion.button>
                </div>
              </div>

              <div className="flex items-center gap-2 mt-4">
                <StarRating rating={MOCK_DOCTOR.averageRating} />
                <span className="text-gray-600">
                  {MOCK_DOCTOR.averageRating} ({MOCK_DOCTOR.totalReviews} reviews)
                </span>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
                <InfoCard icon={Award} label="Experience" value={MOCK_DOCTOR.experience} />
                <InfoCard icon={Users} label="Patients" value={MOCK_DOCTOR.patientsServed} />
                <InfoCard icon={MapPin} label="Location" value={MOCK_DOCTOR.location} />
                <InfoCard icon={Calendar} label="Availability" value="Mon-Fri" />
              </div>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="mt-6 w-full md:w-auto px-6 py-3 bg-blue-500 text-white rounded-lg font-medium flex items-center justify-center gap-2 hover:bg-blue-600 transition-colors"
              >
                <MessageCircle size={20} />
                Book Appointment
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
            <RatingDistribution ratings={RATING_DISTRIBUTION} total={MOCK_DOCTOR.totalReviews} />
          </motion.div>

          {/* Evaluation Criteria */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-white rounded-xl shadow-lg p-6"
          >
            <h2 className="text-xl font-semibold mb-6">Evaluation Criteria</h2>
            <div className="space-y-4">
              {[
                { label: 'Medical Accuracy', icon: Stethoscope, rating: 4.8 },
                { label: 'Communication', icon: MessageCircle, rating: 4.6 },
                { label: 'Punctuality', icon: Clock, rating: 4.3 },
                { label: 'Experience', icon: Brain, rating: 4.7 }
              ].map((criteria) => (
                <motion.div
                  key={criteria.label}
                  whileHover={{ scale: 1.02 }}
                  className={`flex items-center gap-4 p-4 rounded-lg cursor-pointer ${
                    selectedCriteria === criteria.label
                      ? 'bg-blue-50 border border-blue-200'
                      : 'hover:bg-gray-50'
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
              {MOCK_DOCTOR.certifications.map((cert, index) => (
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
      </div>
    </div>
  );
}

export default Doctorreview;