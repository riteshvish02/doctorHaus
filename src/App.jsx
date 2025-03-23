import React, { useEffect } from 'react'
import Home  from './components/Home'
import { Route, Routes, useNavigate } from 'react-router-dom'
import Login from './components/Login'
import Signup from './components/Signup'
import AddDoctor from './components/AddDoctor'
import Protectedroute from './components/Protectedroute'
import AddHospital from './components/AddHospital'
import Hospitalreview from './components/Hospitalreview'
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
          <Route path='/add/hospitalreview' element={
            <>
               <Hospitalreview/>
            </>
           }>
          </Route>
        <Route path='/login' element={<Login/>}></Route>
        <Route path='/register' element={<Signup/>}></Route>
      </Routes>
    </>
  )
}

export default App
