import React, { useState } from 'react'
import './App.css'
import Container from 'react-bootstrap/Container';
import { Route, Routes } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import ProtectedUserRoute from './protectedRoutes/ProtectedUserRoute'
import Home from './pages/Home';
import Alerts from './pages/Alerts';
import Report from './pages/Report';
import Profile from './pages/Profile';
import ProtectedAdminRoute from './protectedRoutes/ProtectedAdminRoute';
import ManageAlerts from './pages/ManageAlerts';
import VerifyReports from './pages/VerifyReports';
import Users from './pages/Users';

export default function App() {
  const [currentUser, setCurrentUser] = useState(null)
    const [userData, setUserData] = useState({
  username: '',
  fullName: {
    firstName: '',
    lastName: ''
  },
  dateOfBirth: '',
  contactDetails: {
    email: '',
    phoneNumber: '',
  },
  address:{
    line1: '',
    line2:'',
    city: '',
    province: '',
  },
  residentialStatus: '',
  reputation: '',
  admin:false,
  dataConsent: false,
  optionalDataConsent: false,
  password: '',

  })

  const [loggedIn, setLoggedIn] = useState(false)
  const [error, setError] = useState(null)
  return (
    <>
      <Container id='appContainer' role='main'>
        <Routes>
          {loggedIn ? (
            <>
              <Route exact path='/' element={
                <ProtectedUserRoute currentUser={currentUser}>
                  <Home currentUser={currentUser} loggedIn={loggedIn}/>
                </ProtectedUserRoute>
              }/>
              <Route path='/alerts' element={
                <ProtectedUserRoute currentUser={currentUser}>
                  <Alerts currentUser={currentUser} loggedIn={loggedIn}/>
                </ProtectedUserRoute>
              }/>
              <Route path='/report' element={
                <ProtectedUserRoute currentUser={currentUser}>
                  <Report currentUser={currentUser} loggedIn={loggedIn}/>
                </ProtectedUserRoute>
              }/>
              <Route path='/profile' element={
                <ProtectedUserRoute currentUser={currentUser}>
                  <Profile currentUser={currentUser} loggedIn={loggedIn}/>
                </ProtectedUserRoute>
              }/>
              <Route path='/manageAlerts' element={
                <ProtectedAdminRoute currentUser={currentUser}>
                  <ManageAlerts currentUser={currentUser} loggedIn={loggedIn}/>
                </ProtectedAdminRoute>
              }/>
              <Route path='/verify' element={
                <ProtectedAdminRoute currentUser={currentUser}>
                  <VerifyReports currentUser={currentUser} loggedIn={loggedIn}/>
                </ProtectedAdminRoute>
              }/>
              <Route path='/manageUsers' element={
                <ProtectedAdminRoute currentUser={currentUser}>
                  <Users currentUser={currentUser} loggedIn={loggedIn}/>
                </ProtectedAdminRoute>
              }/>
            </>
          ):(
            <>
              <Route exact path='/' element={
                <Login 
                  loggedIn={loggedIn} 
                  currentUser={currentUser} 
                  setCurrentUser={setCurrentUser} 
                  userData={userData} 
                  setUserData={setUserData} 
                  setError={setError}/>
              }/>
              <Route path='/reg' element={
                <Register 
                  loggedIn={loggedIn} 
                  currentUser={currentUser} 
                  setError={setError}/>
              }/>
            </>
          )}
        </Routes>
      </Container>
    </>
  )
}
