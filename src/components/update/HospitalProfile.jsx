import React, { useEffect, useState } from 'react';
import { Building2, MapPin, Phone, Globe, Star, Clock, Stethoscope } from 'lucide-react';
import {fetchHospitals,clearHosError,clearHosMessage} from "../../store/actions/hospitalaction"
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
// Mock data - replace with actual API calls

function HospitalProfile() {
  const [hospitals, setHospitals] = useState([]);
  const navigate = useNavigate();
  const hospital = useSelector((state)=>state.Hospital)
  const dispatch = useDispatch();
  const handleEdit = (id) => {
     navigate(`/edit-hospital/${id}`)
  };
  useEffect(()=>{
    console.log("hehehehe editt");
    
    dispatch(fetchHospitals());
    setHospitals(hospital.hospitals);
    
  },[dispatch,hospital.hospitals.length])
  

  const getHospitalTypeColor = (type) => {
    const colors = {
      'general': 'bg-blue-100 text-blue-800',
      'university': 'bg-purple-100 text-purple-800',
      'local clinic': 'bg-green-100 text-green-800',
      'traditional korean medicine clinic': 'bg-amber-100 text-amber-800'
    };
    return colors[type] || 'bg-gray-100 text-gray-800';
  };

  return  (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Hospitals Directory</h1>
        {hospitals.length > 0 ? (
        <div>
        <div className="">
          {hospitals.map(hospital => (
            <div key={hospital._id} className="bg-white mt-3 w-full rounded-lg shadow-md  p-6">
                <>
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h2 className="text-xl font-semibold text-gray-900">{hospital.name}</h2>
                      <span className={`inline-flex capitalize items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getHospitalTypeColor(hospital.hospitalType)} mt-2`}>
                        {hospital.hospitalType} Hospital
                      </span>
                    </div>
                    {hospital.isVerified && (
                      <span className="bg-blue-50 text-blue-700 text-xs px-2 py-1 rounded-full">Verified</span>
                    )}
                  </div>
                  
                  <div className="space-y-3 mb-4">
                    <div className="flex items-center text-gray-600">
                      <MapPin className="h-5 w-5 mr-2" />
                      <span>{hospital.address}</span>
                    </div>
                    <div className="flex items-center text-gray-600">
                      <Phone className="h-5 w-5 mr-2" />
                      <span>{hospital.phone ? hospital.phone : "Not Added"}</span>
                    </div>
                    <div className="flex items-center text-gray-600">
                      <Clock className="h-5 w-5 mr-2" />
                      <span>{hospital.operatingHours}</span>
                    </div>
                    <div className="flex items-center text-gray-600">
                      <Stethoscope className="h-5 w-5 mr-2" />
                      <span>{hospital.specialties.join(', ')}</span>
                    </div>
                    <div className="flex items-center text-gray-600">
                      <Star className="h-5 w-5 mr-2 text-yellow-400" />
                      <span>{hospital.rating} / 5.0</span>
                    </div>
                  </div>

                  <div className="flex justify-between items-center mt-4 pt-4 border-t border-gray-200">
                    
                    <button
                      onClick={() => handleEdit(hospital._id)}
                      className="px-4 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200"
                    >
                      Update
                    </button>
                  </div>
                </>
            </div>
          ))}
        </div>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center text-center mt-20">
         
          <h2 className="text-xl font-semibold text-gray-700">No Hospitals Added Yet</h2>
          <p className="text-gray-500 mt-2">Please add hospitals to see them listed here.</p>
        </div>
      )}
      </div>
    </div>
  );
}

export default HospitalProfile;