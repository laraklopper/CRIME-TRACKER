/*App.js: main application component of the application. 
- Sets up the routing and state management for the application. 
-Uses React Router to define routes for different pages and components. 
- manages the state of the application, including user authentication and error handling.
 */
//IMPORT REQUIRED LIBRARIES AND COMPONENTS:
import React, { useState } from 'react'
// IMPORT CSS STYLESHEETS:
import './App.css'
// BOOTSTRAP COMPONENTS:
import Container from 'react-bootstrap/Container';
import Row from 'react-bootstrap/Row';
import Col from 'react-bootstrap/Col';
// IMPORT REACT-ROUTER-DOM COMPONENTS:
import { Route, Routes, useNavigate} from 'react-router-dom';
// IMPORT PROTECTED ROUTE COMPONENTS:
import ProtectedAdminRoute from './protectedRoutes/ProtectedAdminRoute';
import ProtectedUserRoute from './protectedRoutes/ProtectedUserRoute';
// IMPORT PUBLIC PAGES:
import Login from './pages/Login';
import Register from './pages/Register';
// IMPORT PRIVATE PAGES:
import Home from './pages/Home';
import Alerts from './pages/Alerts';
import Report from './pages/Report';
import Profile from './pages/Profile';
// IMPORT ADMIN PAGES:
import ManageAlerts from './pages/ManageAlerts';
import VerifyReports from './pages/VerifyReports';
import Users from './pages/Users';
//IMPORT ICONS FROM LUCIDE-REACT:
import { Bug } from 'lucide-react';


//========MAIN APP FUNCTION========
export default function App() {//export default App.js function component
  //======STATE VARIABLES======
  const [users, setUsers] = useState([])//State to hold the list of users
  const [currentUser, setCurrentUser] = useState(null)//State to hold the currently logged-in user
    const [userData, setUserData] = useState({//State to hold the login form data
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
  const [loggedIn, setLoggedIn] = useState(false)//State to hold the login status of the user
  const [error, setError] = useState(null)//State to hold the error message shown in the global error banner (null hides it)

  const navigate = useNavigate()
  return (
    <>
      <Container id='appContainer' role='main'>
      <Row id='globalErrorRow'>
        <Col id='errorCol1'/>
        <Col xs={5} id='errorCol2'>
          <div id='errorBlock'>
            {error && (
              <span className='errorSpan'>
                <Bug aria-hidden='true' focusable='false'/>
                <p id='errorText'>{error}</p>
              </span>
            )}
          </div>
        </Col>
        <Col id='errorCol3'/>
      </Row>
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
