import React, { useCallback, useState } from 'react'
import '../css/pagesCSS/Home.css'
import '../css/pagesCSS/PageSetup.css'
import Row from 'react-bootstrap/Row';
import Col from 'react-bootstrap/Col';
import Header from '../components/Header'
import Footer from '../components/Footer'
import AdminRegisForm from '../components/AdminRegisForm';

export default function Home(
   {
    loggedIn,
    setError,
    setCurrentUser,
    currentUser,
    logout
  }
) {
   const userId = currentUser?._id
    const dismissKey = `adminFormDismissed_${userId}`
    const [dismissedForId, setDismissedForId] = useState(null)

      const adminFormDismissed = Boolean(userId) && (
      dismissedForId === userId ||
      localStorage.getItem(dismissKey) === 'true'
    )
    const exitAdminForm = useCallback(() => {
        localStorage.setItem(dismissKey, 'true')
    setDismissedForId(userId)
    },[setDismissedForId, userId, dismissKey])
  return (
    <div id='pageContainer'>
      <Header heading={'DASHBOARD'} currentUser={currentUser} loggedIn={loggedIn}/>
      <section id='homeSection1'>
        <div id='dashboardPanal'>
          <Row id='homeRow1'>
        <Col id='welcomeCol1'></Col>
        <Col xs={6} id='welcomeCol2'>
          <span className='welcomeSpan'>
            <h4>WELCOME:</h4>
            <h4>{currentUser.username}</h4>
          </span>
        </Col>
        <Col id='welcomeCol3'/>
      </Row>
      <div id='adminRegisPanal'>
        <Row id='adminRegisRow'>
          <Col md={12} id='adminRegisCol'>
            <div id='adminRegisDiv'>
              <AdminRegisForm
                setCurrentUser={setCurrentUser}
                setError={setError}
                
              />
            </div>
          </Col>
        </Row>
      </div>
        </div>

      </section>
      <Footer loggedIn={loggedIn} logout={logout}/>
    </div>
  )
}
