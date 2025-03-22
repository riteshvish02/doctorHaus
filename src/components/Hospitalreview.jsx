import React from 'react';
import { Star, MapPin, Phone, Mail, Globe, Building2, Stethoscope, Clock, Users, Armchair as Wheelchair, ShieldCheck, Heart, Calendar, Award, Sparkles, ThumbsUp, Siren } from 'lucide-react';
import { Card, Title, Text, Metric } from "@tremor/react";
import { motion } from "framer-motion";

const hospitalData = {
  name: "New York Presbyterian Hospital",
  type: "General Hospital & Trauma Center",
  location: "525 E 68th St, New York, NY 10065",
  contact: {
    phone: "+1 (212) 746-5454",
    email: "contact@nyp.org",
    website: "www.nyp.org"
  },
  ratings: {
    overall: 4.2,
    totalReviews: 856,
    criteria: {
      patientCare: 4.5,
      waitingTime: 3.8,
      facilities: 4.7,
      staffBehavior: 4.3,
      cleanliness: 4.6,
      emergencyServices: 4.4,
      valueForMoney: 4.1,
      accessibility: 4.2,
      technology: 4.5,
      expertise: 4.7
    }
  },
  features: [
    "24/7 Emergency Services",
    "Advanced Imaging Center",
    "Level 1 Trauma Center",
    "Teaching Hospital",
    "Research Facility"
  ]
};

const ratingCards = [
  { icon: Heart, label: "Patient Care", value: hospitalData.ratings.criteria.patientCare, color: "text-rose-500", bgColor: "bg-rose-100" },
  { icon: Clock, label: "Waiting Time", value: hospitalData.ratings.criteria.waitingTime, color: "text-amber-500", bgColor: "bg-amber-100" },
  { icon: Building2, label: "Facilities", value: hospitalData.ratings.criteria.facilities, color: "text-blue-500", bgColor: "bg-blue-100" },
  { icon: Users, label: "Staff Behavior", value: hospitalData.ratings.criteria.staffBehavior, color: "text-indigo-500", bgColor: "bg-indigo-100" },
  { icon: Sparkles, label: "Cleanliness", value: hospitalData.ratings.criteria.cleanliness, color: "text-green-500", bgColor: "bg-green-100" },
  { icon: Siren, label: "Emergency Services", value: hospitalData.ratings.criteria.emergencyServices, color: "text-red-500", bgColor: "bg-red-100" },
  { icon: Award, label: "Value for Money", value: hospitalData.ratings.criteria.valueForMoney, color: "text-purple-500", bgColor: "bg-purple-100" },
  { icon: Wheelchair, label: "Accessibility", value: hospitalData.ratings.criteria.accessibility, color: "text-teal-500", bgColor: "bg-teal-100" },
  { icon: Stethoscope, label: "Technology", value: hospitalData.ratings.criteria.technology, color: "text-cyan-500", bgColor: "bg-cyan-100" },
  { icon: ThumbsUp, label: "Expertise", value: hospitalData.ratings.criteria.expertise, color: "text-emerald-500", bgColor: "bg-emerald-100" }
];


function Hospitalreview() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center">
            <h1 className="text-2xl font-bold text-gray-900">DoctorHaus</h1>
            <div className="flex space-x-4">
              <button className="px-4 py-2 rounded-md text-sm font-medium text-gray-700">Sign In</button>
              <button className="px-4 py-2 rounded-md text-sm font-medium text-white bg-blue-600 hover:bg-blue-700">
                Sign Up
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <Card className="p-6">
          {/* Hospital Info Section */}
          <div className="flex flex-col md:flex-row items-start md:items-center space-y-4 md:space-y-0 md:space-x-6 mb-8">
            <div className="w-32 h-32 bg-blue-100 rounded-xl flex items-center justify-center flex-shrink-0">
              <Building2 className="w-16 h-16 text-blue-600" />
            </div>
            <div className="flex-grow">
              <Title className="text-2xl mb-2">{hospitalData.name}</Title>
              <Text className="text-gray-600 mb-4">{hospitalData.type}</Text>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-center space-x-2">
                  <Text>{hospitalData.location}</Text>
                </div>
                <div className="flex items-center space-x-2">
                  <Phone className="w-5 h-5 text-gray-400" />
                  <Text>{hospitalData.contact.phone}</Text>
                </div>
                <div className="flex items-center space-x-2">
                  <Mail className="w-5 h-5 text-gray-400" />
                  <Text>{hospitalData.contact.email}</Text>
                </div>
                <div className="flex items-center space-x-2">
                  <Globe className="w-5 h-5 text-gray-400" />
                  <Text>{hospitalData.contact.website}</Text>
                </div>
              </div>
            </div>
            <div className="text-center md:text-right">
              <div className="bg-blue-50 rounded-xl p-6">
                <Metric className="text-4xl mb-2">{hospitalData.ratings.overall.toFixed(1)}</Metric>
                <div className="flex justify-center space-x-1 mb-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={`w-6 h-6 ${
                        star <= hospitalData.ratings.overall
                          ? 'fill-yellow-400 text-yellow-400'
                          : 'text-gray-200'
                      }`}
                    />
                  ))}
                </div>
                <Text className="text-gray-600">{hospitalData.ratings.totalReviews} reviews</Text>
              </div>
              <button className="mt-4 w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors">
                Write a Review
              </button>
            </div>
          </div>

          {/* Features Section */}
          <div className="mb-8">
            <Title className="mb-4">Hospital Features</Title>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
              {hospitalData.features.map((feature, index) => (
                <div
                  key={index}
                  className="bg-gray-50 rounded-lg p-3 flex items-center space-x-2"
                >
                  <ShieldCheck className="w-5 h-5 text-green-500" />
                  <Text className="text-sm">{feature}</Text>
                </div>
              ))}
            </div>
          </div>

          {/* Rating Cards Grid */}
          <div>
            <Title className="mb-6">Detailed Ratings</Title>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {ratingCards.map((card, index) => (
                <RatingCard key={index} {...card} />
              ))}
            </div>
          </div>
        </Card>
      </main>
    </div>
  );
}

export default Hospitalreview;