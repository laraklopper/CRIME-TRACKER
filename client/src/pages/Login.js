import React, { useCallback, useState } from 'react'
import '../css/pagesCSS/PageSetup.css'
import '../css/pagesCSS/LoggedOut.css'
import Row from 'react-bootstrap/Row';
import Col from 'react-bootstrap/Col';
import Header from '../components/Header'
import LoginForm from '../components/LoginForm';
import Footer from '../components/Footer';
import { useNavigate } from 'react-router-dom';

export default function Login({userData, setUserData, loggedIn, currentUser, logout, setCurrentUser, setLoggedIn, setError}) {
  const [loading, setLoading] = useState(false )
  const navigate = useNavigate()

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
      const data = await response.json().catch(() => ({}));
      if (response.ok && data.token) {
        // Save the session so authorised requests can send "Authorization: Bearer <token>"
        localStorage.setItem('token', data.token)
        localStorage.setItem('username', data.user?.username || username)
        localStorage.setItem('loggedIn', 'true')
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
  return (
    <div id='pageContainer'>
        <Header mainHeader={'LOGIN'} loggedIn={loggedIn} currentUser={currentUser}/>
        <section id='loginSection'>
           <Row id='loginRow'>
        <Col id='loginCol1'/>
        <Col id='loginCol2' xs={5}>
          <div id='loginPanal'>
            <LoginForm
              setUserData={setUserData}
              userData={userData}
              submitLogin={submitLogin}
              loading={loading}
            />
          </div>
        </Col>
        <Col id='loginCol3'/>
      </Row>
        </section>
        <Footer loggedIn={loggedIn} logout={logout}/>
    </div>
  )
}
