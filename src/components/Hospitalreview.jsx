import React, { useEffect } from 'react';
import { Star, MapPin, Phone, Mail, Globe, Building2, Stethoscope, Clock, Users, Armchair as Wheelchair, ShieldCheck, Heart, Calendar, Award, Sparkles, ThumbsUp, Siren, Flag } from 'lucide-react';
import { Card, Title, Text, Metric } from "@tremor/react";
import { motion } from "framer-motion";
import {fetchSingleHospital,clearError} from "../store/actions/hospitalaction"
import { useDispatch, useSelector } from 'react-redux';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { useSnackbar } from 'notistack';
import { format } from "date-fns";

const AverageData = {
    patientCare: 0,
    waitingTime: 0,
    facilities: 0,
    staffBehavior: 0,
    cleanliness: 0,
    emergencyServices: 0,
    accessibility: 0,
    technology: 0,
    expertise: 0,
};

function calculateAvgreviews(hospital){
    console.log(hospital);
    
    if(hospital.reviews.length > 0 ){
        hospital.reviews.forEach((review,index)=>{
            AverageData['patientCare'] += review.patientCare;
            AverageData['waitingTime'] += review.waitingTime;
            AverageData['facilities'] += review.facilities;
            AverageData['staffBehavior'] += review.staffBehavior;
            AverageData['cleanliness'] += review.cleanliness;
            AverageData['emergencyServices'] += review.emergencyServices;
            AverageData['accessibility'] += review.accessibility;
            AverageData['technology'] += review.technology;
            AverageData['expertise'] += review.expertise;
        })
        const length = hospital.reviews.length;
        AverageData['patientCare'] = AverageData['patientCare']/length;
        AverageData['waitingTime'] = AverageData['waitingTime']/length;
        AverageData['facilities'] = AverageData['facilities']/length;
        AverageData['staffBehavior'] = AverageData['staffBehavior']/length;
        AverageData['cleanliness'] = AverageData['cleanliness']/length;
        AverageData['emergencyServices'] = AverageData['emergencyServices']/length;
        AverageData['accessibility'] = AverageData['accessibility']/length;
        AverageData['technology'] = AverageData['technology']/length;
        AverageData['expertise'] = AverageData['expertise']/length;
        }
        console.log(AverageData);
        
}

const ratingCards = [
    { icon: Heart, label: "Patient Care", value:AverageData.patientCare, color: "text-rose-500", bgColor: "bg-rose-100" },
    { icon: Clock, label: "Waiting Time", value:AverageData.waitingTime, color: "text-amber-500", bgColor: "bg-amber-100" },
    { icon: Building2, label: "Facilities", value:AverageData.facilities, color: "text-blue-500", bgColor: "bg-blue-100" },
    { icon: Users, label: "Staff Behavior", value:AverageData.staffBehavior, color: "text-indigo-500", bgColor: "bg-indigo-100" },
    { icon: Sparkles, label: "Cleanliness", value:AverageData.cleanliness, color: "text-green-500", bgColor: "bg-green-100" },
    { icon: Siren, label: "Emergency Services", value:AverageData.emergencyServices, color: "text-red-500", bgColor: "bg-red-100" },
    { icon: Wheelchair, label: "Accessibility", value:AverageData.accessibility, color: "text-teal-500", bgColor: "bg-teal-100" },
    { icon: Stethoscope, label: "Technology", value:AverageData.technology, color: "text-cyan-500", bgColor: "bg-cyan-100" },
    { icon: ThumbsUp, label: "Expertise", value:AverageData.expertise, color: "text-emerald-500", bgColor: "bg-emerald-100" }
];



function RatingCard({ icon: Icon, label, value, color, bgColor }) {
    let str = label.replace(/\s+/g, "");
    let rate = str.charAt(0).toLowerCase() + str.slice(1);
    const newValue = value+AverageData[rate];
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="bg-white rounded-xl shadow-sm p-4 flex items-center justify-between"
        >
            <div className="flex items-center space-x-3">
                <div className={`p-3 rounded-lg ${bgColor}`}>
                    <Icon className={`w-6 h-6 ${color}`} />
                </div>
                <div>
                    <Text className="font-medium">{label}</Text>
                    <div className="flex items-center mt-1">
                        <Text className="text-xl font-bold mr-2">{newValue.toFixed(1)}</Text>
                        <div className="flex">
                            {[1, 2, 3, 4, 5].map((star) => (
                                <Star
                                    key={star}
                                    className={`w-4 h-4 ${star <= newValue
                                        ? 'fill-yellow-400 text-yellow-400'
                                        : 'text-black/25'
                                        }`}
                                />
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </motion.div>
    );
}

function RatingBlocks({ label, value, color = "bg-green-400" }) {
    return (
        <div className="flex items-center justify-between gap-4">
            <Text className="text-sm font-medium">{label}</Text>
            <div className="flex gap-[2px]">
                {[1, 2, 3, 4, 5].map((block) => (
                    <div
                        key={block}
                        className={`h-5 w-8 rounded-sm ${block <= value
                            ? color
                            : 'bg-[#c8c5c5]'
                            }`}
                    />
                ))}
            </div>
        </div>
    );
}

function UserReviewCard({ review }) {
    const getRatingColor = (value) => {
        if (value > 2 && value < 4) return "bg-yellow-400";
        else if (value === 4) return "bg-green-400";
        else if (value > 4) return "bg-green-500";
        return "bg-red-400";
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="bg-black/4 rounded-lg p-4 md:p-6"
        >
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 gap-2">
                <Text className="text-sm text-gray-500"><span className='text-black font-medium'>Created At</span> : {format(new Date(review.createdAt), "PPpp")}</Text>
                <div className="flex flex-col items-center">
                        <span className='font-medium'>Overall</span>
                    <div className="bg-yellow-200 px-3 py-1 sm:px-4 sm:py-2 rounded">
                        <span className="text-lg sm:text-2xl font-bold">{review.rating.toFixed(1)}</span>
                    </div>
                </div>
            </div>

            <Text className="text-gray-900 mb-6 text-sm sm:text-base p-3 bg-gray-50 rounded-lg">{review.comment}</Text>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4">
                <RatingBlocks label="Patient Care" value={review.patientCare} color={getRatingColor(review.patientCare)} />
                <RatingBlocks label="Waiting Time" value={review.waitingTime} color={getRatingColor(review.waitingTime)} />
                <RatingBlocks label="Facilities" value={review.facilities} color={getRatingColor(review.facilities)} />
                <RatingBlocks label="Staff Behavior" value={review.staffBehavior} color={getRatingColor(review.staffBehavior)} />
                <RatingBlocks label="Cleanliness" value={review.cleanliness} color={getRatingColor(review.cleanliness)} />
                <RatingBlocks label="Emergency Services" value={review.emergencyServices} color={getRatingColor(review.emergencyServices)} />
                <RatingBlocks label="Accessibility" value={review.accessibility} color={getRatingColor(review.accessibility)} />
                <RatingBlocks label="Technology" value={review.technology} color={getRatingColor(review.technology)} />
                <RatingBlocks label="Expertise" value={review.expertise} color={getRatingColor(review.expertise)} />
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-4 text-sm text-gray-600">
                <span className="font-medium">Helpful</span>
                <button className="flex items-center gap-1">
                    <ThumbsUp className="w-4 h-4" /> {}
                </button>
                <button className="flex items-center gap-1">
                    <ThumbsUp className="w-4 h-4 rotate-180" /> {}
                </button>
                <button className="ml-auto">
                    <Flag className="w-4 h-4" />
                </button>
            </div>
        </motion.div>
    );
}


function Hospitalreview() {
    const { enqueueSnackbar } = useSnackbar();
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const {error,hospital} = useSelector(state => state.Hospital)
    if(hospital){
        calculateAvgreviews(hospital);
    }
    const hospitalId = useParams().id;
    useEffect(() => {
        dispatch(fetchSingleHospital(hospitalId));
    },[dispatch])

    useEffect(()=>{
        if(error){
            enqueueSnackbar(error, { variant: "error" });
            dispatch(clearError());
            navigate('/')
        }
    },[error])

    return hospital && (
        <div className="min-h-screen inset-0 bg-gradient-to-r  from-gray-200/20 to-purple-100">

            <main className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8 space-y-8">
                <Card className="p-6">
                    <div className="flex flex-col md:flex-row items-start md:items-center space-y-4 md:space-y-0 md:space-x-6 mb-8">
                        <div className="w-32 h-32 bg-blue-100 rounded-xl flex items-center justify-center flex-shrink-0">
                            <Building2 className="w-16 h-16 text-blue-600" />
                        </div>
                        <div className="flex-grow">
                            <Title className="text-2xl mb-2">{hospital.name}</Title>
                                <h2 className='text-gray-900 text-lg'>Specialties :</h2>
                            <Text className="text-gray-600 text-sm mb-4 flex items-center space-x-2">
                                <span className="text-gray-600 text-sm">{hospital.specialties.join(',  ')}</span>
                            </Text>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="flex items-center space-x-2 bg-black/4 p-3 rounded-lg">
                                    <MapPin className="w-5 h-5 text-gray-400" />
                                    <Text>{hospital.address}</Text>
                                </div>
                                <div className="flex items-center space-x-2 bg-black/4 p-3 rounded-lg">
                                    <Phone className="w-5 h-5 text-gray-400" />
                                    <Text>+91 {hospital.emergencyContact}</Text>
                                </div>
                                <div className="flex items-center space-x-2 bg-black/4 p-3 rounded-lg">
                                    <Mail className="w-5 h-5 text-gray-400" />
                                    <Text>{hospital.email}</Text>
                                </div>
                                <div className="flex items-center space-x-2 bg-black/4 p-3 rounded-lg">
                                    <Globe className="w-5 h-5 text-gray-400" />
                                    <Text><Link to={`${hospital.website}`}>{hospital.website}</Link></Text>
                                </div>
                            </div>
                        </div>
                        <div className="text-center md:text-right">
                            <div className="bg-black/4 rounded-xl p-6">
                                <Metric className="text-4xl mb-2">{hospital.rating.toFixed(1)}</Metric>
                                <div className="flex justify-center  space-x-1 mb-2">
                                    {[1, 2, 3, 4, 5].map((star) => (
                                        <Star
                                            key={star}
                                            className={`w-6 h-6 ${star <= hospital.rating
                                                ? 'fill-yellow-400 text-yellow-400'
                                                : 'text-black/20'
                                                }`}
                                        />
                                    ))}
                                </div>
                                <Text className="text-gray-600">{hospital.reviews.length} reviews</Text>
                            </div>
                            <Link to={`/${hospital._id}/ratehospital`} className="mt-4 w-full justify-center flex items-center bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors">
                                Write a Review
                            </Link>
                        </div>
                    </div>

                    <div className="mb-8">
                        <Title className="mb-4">Hospital Facilites</Title>
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                            {hospital.facilities.map((feature, index) => (
                                <div
                                    key={index}
                                    className="bg-black/4 rounded-lg p-3 flex items-center space-x-2"
                                >
                                    <ShieldCheck className="w-5 h-5 text-green-500" />
                                    <Text className="text-sm">{feature}</Text>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div>
                        <Title className="mb-6">Detailed Ratings</Title>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {ratingCards.map((card, index) => (
                                <RatingCard key={index} {...card} />
                            ))}
                        </div>
                    </div>
                </Card>

                <div className="space-y-4 w-[80%] mx-auto">
                    <div className="flex justify-between items-center">
                        <Title className="text-xl font-bold">{hospital.reviews.length} reviews</Title>
                    </div>

                    <div className="space-y-4">
                        {hospital.reviews.map((review) => (
                            <UserReviewCard key={review._id} review={review} />
                        ))}
                    </div>
                </div>
                
            </main>
        </div>
    );
}

export default Hospitalreview;