import React, { useCallback, useState } from 'react'
import '../css/pagesCSS/PageSetup.css'
import '../css/pagesCSS/LoggedOut.css'
import Row from 'react-bootstrap/Row';
import Col from 'react-bootstrap/Col';
import Header from '../components/Header'
import RegistrationForm from '../components/RegistrationForm'
import { useNavigate } from 'react-router-dom';
import Footer from '../components/Footer';
import { initialUserData } from '../util/formUtil';

export default function Register(
   {
    loggedIn,
    currentUser,
    logout,
    setError
  }
) {
  const [newUserData, setNewUserData] = useState(initialUserData)
  const [loading, setLoading] = useState(false)

  const navigate = useNavigate()
  const addUser = useCallback(async () => {
    try {
      setError(null)
      setLoading(true)
      // Optional line 2: send nothing rather than an empty string (schema minlength is 2)
      const line2 = newUserData.address.line2.trim()
      const payload = {
        ...newUserData,
        address: {
          ...newUserData.address,
          line2: line2 || undefined,
        },
      }
      const response = await fetch('http://localhost:3001/auth/register',{
        method: 'POST',
        mode:'cors',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload)
      })

       const data = await response.json().catch(() => ({}));

       if (response.ok) {
        setNewUserData(initialUserData())
        navigate('/')
       } else {
        setError(data.message || 'Registration failed. Please try again')
       }
    } catch (error) {
      setError('An error occurred during registration. Please try again.');// Set a generic error message for any unexpected errors
      console.error('Registration error:', error);
    }finally{
      setLoading(false)
    }
  },[newUserData, setError, navigate])
  //=======================================
  return (
    <div id='pageContainer'>
      <Header mainHeader={'REGISTER'}  currentUser={currentUser} loggedIn={loggedIn}/>
      <section id='regisSection'>
        <Row id='regisSection'>
        <Col id='regisCol'>
          <div id='regisPanal'>
            <RegistrationForm
              newUserData={newUserData}
              setNewUserData={setNewUserData}
              loading={loading}
              addUser={addUser}
            />
          </div>
        </Col>
      </Row>
      </section>
      <Footer loggedIn={loggedIn} logout={logout}/>
    </div>
  )
}
