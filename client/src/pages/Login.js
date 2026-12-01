import React, { useCallback, useState } from 'react'
import '../css/pagesCSS/PageSetup.css'
import '../css/pagesCSS/LoggedOut.css'
import Row from 'react-bootstrap/Row';
import Col from 'react-bootstrap/Col';
import Header from '../components/Header'
import LoginForm from '../components/LoginForm';
import Footer from '../components/Footer';

export default function Login({userData, setUserData, loggedIn, currentUser, logout, setCurrentUser, setError}) {
  const [loading, setLoading] = useState(false )

  const submitLogin = useCallback(async () => {
    try {
      setError(null)
      setLoading(true)
      const response = await fetch('http://localhost:3001/user/login',{
        method: 'POST',
        mode:'cors',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          username: userData.username,
          password: userData.password
        })
      })
      const data = await response.json().catch(() => ({}));
      if (response.ok) {
        
      } else {
        setError(data.message || 'Login failed. Please try again')
      }
    }
    catch (error) {
      setError(error.message)
    }finally {
      setLoading(false)
    }
  }, [userData, setError, setLoading]);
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
              userData={useState}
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
