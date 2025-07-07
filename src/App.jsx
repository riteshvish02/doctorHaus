import React from 'react';
import { Route, Routes } from 'react-router-dom';
import Home from './components/Home';
import Login from './components/Login';
import Signup from './components/Signup';
import AddDoctor from './components/AddDoctor';
import AddHospital from './components/AddHospital';
import Hospitalreview from './components/Hospitalreview';
import Doctorreview from './components/Doctorreview';
import RateDoctor from './components/RateDoctor';
import RateHospital from './components/RateHospital';
import Doctorsearch from './components/Doctorsearch';
import Protectedroute from './components/Protectedroute';
import UpdateLayout from './components/update/Update'; // Import the new component
import UpdateUser from './components/update/UserProfile'; // Create these components
import UpdateHospital from './components/update/HospitalProfile';
import UpdateDoctor from './components/update/DoctorProfile';
import UpdateHosRating from './components/Edit/EdithosRating'
import UpdateDocRating from './components/Edit/EditdocRating'
import Myratings from './components/Myratings';
import SavedDoctor from './components/SavedDoctor';
import EditHospital from './components/Edit/EditHospital'
import EditDoctor from './components/Edit/EditDoctor';
import Chatbot from './components/Chatbot';
import MedicalChatbot from './components/MedicalChatBot';
import AdminDashboardUser from './components/Admin/user/AdminDashboardUser';
import ProtectedAdmin from './components/ProtectedAdmin';
import AdminDashboardDoctor from './components/Admin/doctor/AdminDashboardDoctor';
import AdminAddDoctor from './components/Admin/doctor/AdminAddDoctor'
import AdminEditDoctor from './components/Admin/doctor/AdminEditDoctor'
import AdminDashboardHospital from './components/Admin/hospital/AdminDashboardHospital';
import AdminEditHospitalPage from './components/Admin/hospital/AdminEditHospitalPage';
import AdminAddHospital from './components/Admin/hospital/AdminAddhospital';
import AdminDashboardDoctorRating from './components/Admin/doctorreview/AdminDashboardDoctorRating';
import AdminEditdocreview from './components/Admin/doctorreview/AdminEditdocreview';
import AdminDashboardHospitalRating from './components/Admin/hospitalreview/AdminDashboardHospitalRating';
import AdminEdithosreview from './components/Admin/hospitalreview/AdminEdithosreview';
const App = () => {
  return (
    <>
      <Routes>
        {/* Your existing routes */}
        <Route path='/' element={<Home/>} />
        <Route path='/add/doctor' element={
          <Protectedroute>
            <AddDoctor/>
          </Protectedroute>
        } />
        <Route path='/add/hospital' element={
          <Protectedroute>
            <AddHospital/>
          </Protectedroute>
        } />
        <Route path='/:id/hospitalreview' element={
          <Protectedroute>
            <Hospitalreview/>
          </Protectedroute>
        } />
        <Route path='/:id/doctorreview' element={
          <Protectedroute>
            <Doctorreview/>
          </Protectedroute>
        } />
        <Route path='/:id/ratedoctor' element={
          <Protectedroute>
            <RateDoctor/>
          </Protectedroute>
        } />
        <Route path='/:id/ratehospital' element={
          <Protectedroute>
            <RateHospital/>
          </Protectedroute>
        } />
         <Route path='/edit-hospitalrating/:id/:reviewId' element={
          <Protectedroute>
            <UpdateHosRating/>
          </Protectedroute>
        } />
         <Route path='/edit-doctorrating/:id/:reviewId' element={
          <Protectedroute>
            <UpdateDocRating/>
          </Protectedroute>
        } />
          <Route path='/edit-hospital/:hospitalId' element={
          <Protectedroute>
            <EditHospital/>
          </Protectedroute>
        } />
         <Route path='/edit-doctor/:doctorId' element={
          <Protectedroute>
            <EditDoctor/>
          </Protectedroute>
        } />
         <Route path='/myratings' element={
          <Protectedroute>
            <Myratings/>
          </Protectedroute>
        } />
         <Route path='/saved-doctors' element={
          <Protectedroute>
            <SavedDoctor/>
          </Protectedroute>
        } />
        <Route path='/login' element={<Login/>} />
        <Route path='/search' element={<Doctorsearch/>} />
        <Route path='/chat' element={
          <Protectedroute>
            <Chatbot/>
          </Protectedroute>
        } />
        {/* <Route path='/chat' element={<MedicalChatbot/>} /> */}
        <Route path='/register' element={<Signup/>} />
        
        {/* New update routes with the UpdateLayout */}
        <Route path='/update' element={
          <Protectedroute>
            <UpdateLayout/>
          </Protectedroute>
        }>
          <Route path='user' element={<UpdateUser/>} />
          <Route path='hospital' element={<UpdateHospital/>} />
          <Route path='doctor' element={<UpdateDoctor/>} />
          {/* Redirect to user update by default */}
          <Route index element={<UpdateUser/>} />
        </Route>

        {/* Admin Routes */}
        <Route path='/admin/dashboard/user' element={
          <ProtectedAdmin>
            <AdminDashboardUser/>
          </ProtectedAdmin>
        } />


          <Route path='/admin/dashboard/doctor' element={
          <ProtectedAdmin>
            <AdminDashboardDoctor/>
          </ProtectedAdmin>
        } />
           <Route path='/admin/dashboard/doctor/add' element={
          <ProtectedAdmin>
            <AdminAddDoctor/>
          </ProtectedAdmin>
        } />
       
          <Route path='/admin/dashboard/doctor/edit/:doctorId' element={
          <ProtectedAdmin>
            <AdminEditDoctor/>
          </ProtectedAdmin>
        } />


         <Route path='/admin/dashboard/hospital' element={
          <ProtectedAdmin>
            <AdminDashboardHospital/>
          </ProtectedAdmin>
        } />
          <Route path='/admin/dashboard/hospital/add' element={
          <ProtectedAdmin>
            <AdminAddHospital/>
          </ProtectedAdmin>
        } />
         <Route path='/admin/dashboard/hospital/edit/:hospitalId' element={
          <ProtectedAdmin>
            <AdminEditHospitalPage/>
          </ProtectedAdmin>
        } />

         <Route path='/admin/dashboard/docreview' element={
          <ProtectedAdmin>
            <AdminDashboardDoctorRating/>
          </ProtectedAdmin>
        } />
         <Route path='/admin/dashboard/docreview/edit/:id/:reviewId' element={
          <ProtectedAdmin>
            <AdminEditdocreview/>
          </ProtectedAdmin>
        } />


         <Route path='/admin/dashboard/hosreview' element={
          <ProtectedAdmin>
            <AdminDashboardHospitalRating/>
          </ProtectedAdmin>
        } />
        <Route path='/admin/dashboard/hosreview/edit/:id/:reviewId' element={
          <ProtectedAdmin>
            <AdminEdithosreview/>
          </ProtectedAdmin>
        } />
      </Routes>
    </>
  );
};

export default App;