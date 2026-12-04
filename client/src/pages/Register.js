//Register.js
//IMPORT REQUIRED MODULES AND PACKAGES
import React, { useCallback, useState } from 'react';
// IMPORT CSS STYLESHEETS
import '../css/pagesCSS/PageSetup.css'
import '../css/pagesCSS/LoggedOut.css'
// IMPORT BOOTSTRAP COMPONENTS
import Row from 'react-bootstrap/Row';
import Col from 'react-bootstrap/Col';
// IMPORT CUSTOM COMPONENTS
import Header from '../components/Header'
import RegistrationForm from '../components/RegistrationForm'
import Footer from '../components/Footer';
//IMPORT REACT-ROUTER-DOM COMPONENTS
import { useNavigate } from 'react-router-dom';
//IMPORT UTILITY FUNCTIONS
import { initialUserData } from '../util/formUtil';

//============MAIN REGISTER COMPONENT===========
export default function Register(//Export default Register.js function component
   {//PROPS PASSED FROM PARENT COMPONENT(App.js)
    loggedIn,
    currentUser,
    logout,
    setError
  }
) {
  // =======STATE VARIABLES===============
  const [newUserData, setNewUserData] = useState(initialUserData)//State to store new user data for registration
  const [loading, setLoading] = useState(false)// State used to disable the button and show loading text

   //=======NAViGATE=======
  // Hook to navigate between different routes
  const navigate = useNavigate()

  //================REQUESTS/CALLBACKS====================
  //Function to register a new user
  const addUser = useCallback(async () => {
    try {
      setError(null)// Clear previous error before trying again
      setLoading(true)
      // Optional line 2: send nothing rather than an empty string (schema minlength is 2)
      const line2 = newUserData.address.line2.trim()
      const payload = {//Payload
        ...newUserData,
        address: {
          ...newUserData.address,
          line2: line2 || undefined,
        },
      }
      // Send a POST request to the auth/register endpoint to register a new user
      const response = await fetch('http://localhost:3001/auth/register',{
        method: 'POST',//HTTP request Method
        mode:'cors',//Enable Cors for cross-origin resource sharing
        headers: {
          'Content-Type': 'application/json',//Specify the Content-Type in the payload as JSON
        },
        body: JSON.stringify(payload)// Convert payload to JSON string
      })

       const data = await response.json().catch(() => ({}));// Safely parse JSON (avoid crash if server returns non-JSON)
       /* Conditional rendering to check if the response
       is not successful (status code is not in the range 200-299)*/
       if (response.ok) {
        setNewUserData(initialUserData())
        navigate('/')// Send the new user to the login page (lives at '/' when logged out)
       } else {
        setError(data.message || 'Registration failed. Please try again')// Set the error state to display the error in the UI
       }
    } catch (error) {
      setError('An error occurred during registration. Please try again.');// Set a generic error message for any unexpected errors
      console.error('Registration error:', error);//Log an error message in the console for debugging purposes
    }finally{
      setLoading(false)// Stop loading state
    }
  },[newUserData, setError, navigate])
  //==============JSX RENDERING=========================
  return (
    <div id='pageContainer' role='main' aria-labelledby='pageTitle'>
    {/* ---------Screen Reader Heading----------- */}
    <p className='visually-hidden' id='pageTitle'>REGISTRATION PAGE</p>
    {/* ======HEADER=========== */}
    {/* Render the Header component with 'REGISTER' as the mainHeader */}
      <Header mainHeader={'REGISTER'}  currentUser={currentUser} loggedIn={loggedIn}/>
      {/* SECTION 1: REGISTRATION FORM */}
      <section id='regisSection'>
        <Row id='regisSection'>
        <Col id='regisCol1'/>
        <Col id='regisCol2' md='10'>
          <div id='regisPanal' role='region'>
            <RegistrationForm
              newUserData={newUserData}
              setNewUserData={setNewUserData}
              loading={loading}
              addUser={addUser}
            />
          </div>
        </Col>
        <Col id='regisCol3'/>
      </Row>
      </section>
      {/* =======FOOTER=========== */}
      <Footer loggedIn={loggedIn} logout={logout}/>
    </div>
  )
}
