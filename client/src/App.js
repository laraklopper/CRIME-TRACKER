/*App.js: main application component of the application. 
- Sets up the routing and state management for the application. 
-Uses React Router to define routes for different pages and components. 
- manages the state of the application, including user authentication and error handling.
 */
//IMPORT REQUIRED LIBRARIES AND COMPONENTS:
import React, { useCallback, useEffect, useState } from 'react'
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
import Users from './pages/Users';
//IMPORT ICONS FROM LUCIDE-REACT:
import { Bug } from 'lucide-react';
import { MAIN_USER_DATA } from './util/userUtil';
import AlertZones from './pages/AlertZones';
import Notifications from './pages/Notifications';

//========MAIN APP FUNCTION========
export default function App() {//export default App.js function component
  //======STATE VARIABLES======
  const [currentUser, setCurrentUser] = useState(null)//State to hold the currently logged-in user
  const [userData, setUserData] = useState(MAIN_USER_DATA)//State to hold the login form data
  const [loggedIn, setLoggedIn] = useState(false)//State to hold the login status of the user
  const [error, setError] = useState(null)//State to hold the error message shown in the global error banner (null hides it)

  const navigate = useNavigate()

  /*const clearSession = () => {
    setCurrentUser(null)
    setLoggedIn(false)
    setUserData(MAIN_USER_DATA)
    navigate('/')
  }*/

  useEffect(() => {
        /*The users list (admin only) is loaded by UsersList.js on the MANAGE USERS page*/
        const fetchCurrentUser = async () => {
          try {
            const token = localStorage.getItem('token')
            if(!loggedIn || !token) return
            const response = await fetch('http://localhost:3001/users/me',{
              method: 'GET',
              mode:'cors',
              headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
              }
              })
              const fetchedUser = await response.json().catch(() => ({}));
              if (!response.ok) {
                throw new Error(fetchedUser?.message || fetchedUser?.error || 'Failed to fetch current user');
              }
              if (fetchedUser && typeof fetchedUser === 'object' && !fetchedUser.error) {
                setCurrentUser(fetchedUser)
                setError(null)
                console.log('[SUCCESS: App.js] Fetched current user data');
              } else {
                throw new Error('Invalid data format received from server');
              }
      
      } catch (error) {
        console.error('Error fetching current user data:', error.message);
        setError(`Error fetching current user data: ${error.message}`);
      }
    }
    //Conditional rendering to check if the user is logged in before fetching data
      if(loggedIn) {
        fetchCurrentUser()
      }
  },[loggedIn ])

  const logout = useCallback(() => {
    localStorage.removeItem('token')
    localStorage.removeItem('username')
    localStorage.removeItem('loggedIn')
    setLoggedIn(false)
    setCurrentUser(null)// Clear the logged-in user
    setError('');// Clear any existing error messages
    setUserData(MAIN_USER_DATA)//Reset the login form data
      /*Use the navigate function to redirect the
    user to the login page after logging out*/
    navigate('/')
  },[navigate])
  return (
    <>
      <Container id='appContainer' role='main' fluid>
      <Row id='globalErrorRow'>
        <Col id='errorCol1'/>
        <Col xs={5} id='errorCol2'>
          <div id='errorBlock'>
          {error && (
              <span className='errorSpan'>
                <Bug style={{color: '#670000'}} aria-hidden='true' focusable='false'/>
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
                  <Home 
                  logout={logout}
                  setError={setError}
                  setCurrentUser={setCurrentUser}
                  currentUser={currentUser} 
                  loggedIn={loggedIn}/>
                </ProtectedUserRoute>
              }/>
              <Route path='/notify' element={
                <ProtectedUserRoute currentUser={currentUser}>
                  <Notifications currentUser={currentUser} setCurrentUser={setCurrentUser} loggedIn={loggedIn} logout={logout} setError={setError}/>
                </ProtectedUserRoute>
              }/>
              <Route path='/alerts' element={
                <ProtectedUserRoute currentUser={currentUser}>
                  <Alerts currentUser={currentUser} loggedIn={loggedIn} logout={logout} setError={setError}/>
                </ProtectedUserRoute>
              }/>
              <Route path='/report' element={
                <ProtectedUserRoute currentUser={currentUser}>
                  <Report currentUser={currentUser} loggedIn={loggedIn} logout={logout} setError={setError}/>
                </ProtectedUserRoute>
              }/>
              <Route path='/profile' element={
                <ProtectedUserRoute currentUser={currentUser}>
                  <Profile setError={setError} currentUser={currentUser} setCurrentUser={setCurrentUser} loggedIn={loggedIn} logout={logout}/>
                </ProtectedUserRoute>
              }/>
              <Route path='/manageAlerts' element={
                <ProtectedAdminRoute currentUser={currentUser}>
                  <ManageAlerts currentUser={currentUser} loggedIn={loggedIn} logout={logout} setError={setError}/>
                </ProtectedAdminRoute>
              }/>
              <Route path='/zones' element={
                <ProtectedAdminRoute currentUser={currentUser}>
                  <AlertZones setError={setError} logout={logout} loggedIn={loggedIn} currentUser={currentUser}/>
                </ProtectedAdminRoute>
              }/>
              <Route path='/manageUsers' element={
                <ProtectedAdminRoute currentUser={currentUser}>
                  <Users currentUser={currentUser} loggedIn={loggedIn} logout={logout} setError={setError}/>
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
                  setLoggedIn={setLoggedIn}
                  userData={userData}
                  logout={logout}
                  setUserData={setUserData} 
                  setError={setError}/>
              }/>
              <Route path='/reg' element={
                <Register 
                logout={logout}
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
