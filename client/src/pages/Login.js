// Login.js
import React, { useCallback, useState } from 'react'
// IMPORT CSS STYLESHEETS
import '../css/pagesCSS/PageSetup.css'
import '../css/pagesCSS/LoggedOut.css'
// IMPORT BOOTSTRAP COMPONENTS
import Row from 'react-bootstrap/Row';
import Col from 'react-bootstrap/Col';
//IMPORT CUSTOM COMPONENTS
import Header from '../components/Header'
import LoginForm from '../components/LoginForm';
import Footer from '../components/Footer';
//IMPORT REACT-ROUTER-DOM COMPENTS
import { useNavigate } from 'react-router-dom';
import { UserLock } from 'lucide-react';

//============MAIN LOGIN COMPONENT===========
export default function Login(//Export the default Login function component
  {//PROPS PASSED FROM PARENT COMPONENT (App.js)
    userData, 
    setUserData, 
    loggedIn, 
    currentUser, 
    logout, 
    setCurrentUser, 
    setLoggedIn, 
    setError
  }) {
      //=============STATE VARIABLES=============
     const [loading, setLoading] = useState(false )
    //=======NAViGATE=======
    // Hook to navigate between different routes
    const navigate = useNavigate()

    //=========REQUESTS/CALLBACKS==============
    // Function to submit user login
  const submitLogin = useCallback(async () => {
    const username = userData.username.trim()
    const { password } = userData
    // Don't send the request if a field is empty (the form also shows inline errors)
    if (!username || !password) {
      setError('Please enter your username and password.')
      return
    }
    try {
      setError(null)
      setLoading(true)
      const response = await fetch('http://localhost:3001/auth/login',{
        method: 'POST',
        mode:'cors',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username, password })
      })
      const data = await response.json().catch(() => ({}));// Safely parse JSON (avoid crash if server returns non-JSON)
         /* Conditional rendering to check if the response
       is not successful (status code is not in the range 200-299)*/
      if (response.ok && data.token) {
        // Save the session so authorised requests can send "Authorization: Bearer <token>"
        localStorage.setItem('token', data.token)
        localStorage.setItem('username', data.user?.username || username)// Store the user's username in the localStorage under the key 'username'
        localStorage.setItem('loggedIn', 'true')/*/ Store the user's username in the localStorage 
        under the key 'username'Setting it to true if the user is logged in*/
        setCurrentUser(data.user)// Logged-in user returned by the server
        setUserData((prev) => ({ ...prev, password: '' }))// Don't keep the password in state
        setLoggedIn(true)// Switches App.js to the logged-in routes
        navigate('/')
      } else {
        setError(data.message || 'Login failed. Please try again')
      }
    }
    catch (error) {
      console.error('[ERROR: Login.js] Login request failed:', error)
      setError('Unable to reach the server. Please try again.')
    }finally {
      setLoading(false)
    }
  }, [userData, setUserData, setError, setCurrentUser, setLoggedIn, navigate]);

  //================JSX RENDERING====================
  return (
    <div id='pageContainer'>
        <Header mainHeader={'LOGIN'} loggedIn={loggedIn} currentUser={currentUser}/>
        <Row id='eventRow'>
          <Col id='eventCol'>
            <div className='eventBar'>
              <div className='eventTrack'>
                <UserLock className='eventSlide' style={{ color: '#000'}} size={32} aria-hidden='true' focusable='false'/>
              </div>
            </div>
          </Col>
        </Row>
        <section id='loginSection'>
           <Row id='loginRow'>
        <Col id='loginCol1' xs={0}/>
        <Col id='loginCol2' xs={12}>
          <div id='loginPanal'>
            <LoginForm
              setUserData={setUserData}
              userData={userData}
              submitLogin={submitLogin}
              loading={loading}
            />
          </div>
        </Col>
        <Col id='loginCol3' xs={0}/>
      </Row>
        </section>
        <Footer loggedIn={loggedIn} logout={logout}/>
    </div>
  )
}
