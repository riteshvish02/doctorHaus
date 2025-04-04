import React, { useEffect } from 'react'
import Home  from './components/Home'
import { Route, Routes, useNavigate } from 'react-router-dom'
import Login from './components/Login'
import Signup from './components/Signup'
import AddDoctor from './components/AddDoctor'
import Protectedroute from './components/Protectedroute'
import AddHospital from './components/AddHospital'
import Hospitalreview from './components/Hospitalreview'
import Doctorreview from './components/Doctorreview'
import RateDoctor from './components/RateDoctor'
import RateHospital from './components/RateHospital'
import Doctorsearch from './components/Doctorsearch'
const App = () => {
  return (
    <>
      <Routes>
           <Route path='/' element={
              <Home/>
           }>
          </Route>
          <Route path='/add/doctor' element={
            <Protectedroute>
               <AddDoctor/>
            </Protectedroute>
           }>
          </Route>
          <Route path='/add/hospital' element={
            <Protectedroute>
               <AddHospital/>
            </Protectedroute>
           }>
          </Route>
          <Route path='/:id/hospitalreview' element={
            <Protectedroute>
               <Hospitalreview/>
            </Protectedroute>
           }>
          </Route>
          <Route path='/:id/doctorreview' element={
            <Protectedroute>
               <Doctorreview/>
            </Protectedroute>
           }>
          </Route>
          <Route path='/:id/ratedoctor' element={
            <Protectedroute>
               <RateDoctor/>
            </Protectedroute>
           }>
          </Route>
          <Route path='/:id/ratehospital' element={
            <Protectedroute>
               <RateHospital/>
            </Protectedroute>
           }>
          </Route>
          <Route path='/login' element={<Login/>}></Route>
          <Route path='/search' element={<Doctorsearch/>}></Route>
        <Route path='/register' element={<Signup/>}></Route>
      </Routes>
    </>
  )
}

export default App
