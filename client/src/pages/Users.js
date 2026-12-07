import React from 'react'
import '../css/pagesCSS/Admin.css'
import '../css/pagesCSS/PageSetup.css'
// IMPORT BOOTSTRAP COMPONENTS
import Row from 'react-bootstrap/Row';
import Col from 'react-bootstrap/Col';
import Header from '../components/Header'
import Footer from '../components/Footer'
import UsersList from '../components/UsersList'
import { BookUser } from 'lucide-react';

export default function Users(
   {
    loggedIn,
    currentUser,
    logout,
    setError
  }
) {
  return (
    <div id='pageContainer' aria-labelledby='pageTitle' role='main'>
     {/* ----------Screen Reader Heading------------ */}
    <p className='visually-hidden' id='pageTitle'>Admin only manage users page</p>
    {/* ============HEADER================== */}
    {/* Render the Header.js component with 'MANAGE USERS' as the heading */}
      <Header heading={'MANAGE USERS'} currentUser={currentUser} loggedIn={loggedIn}/>
      <Row id='eventRow'>
        <Col id='eventCol'>
          <div className='eventBar'>
            <div className='eventTrack'>
              <BookUser className='eventSlide' color='#000' aria-hidden='true' focusable='false'/>
            </div>
          </div>
        </Col>
      </Row>
      <section id='usersSection1'>
        <div id='usersDiv'>
          <UsersList
            currentUser={currentUser}
            setError={setError}
          />
        </div>
      </section>
      <Footer loggedIn={loggedIn} logout={logout}/>
    </div>
  )
}
