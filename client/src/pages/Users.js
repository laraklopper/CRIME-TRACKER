import React from 'react'
import '../css/pagesCSS/Admin.css'
import Row from 'react-bootstrap/Row';
import Col from 'react-bootstrap/Col';
import Header from '../components/Header'
import Footer from '../components/Footer'

export default function Users(
   {
    loggedIn,
    currentUser,
    logout
  }
) {
  return (
    <div id='pageContainer'>
      <Header heading={'MANAGE USERS'} currentUser={currentUser} loggedIn={loggedIn}/>
      <section id='usersSection1'>
        <div id='usersDiv'>
          <Row id='userListRow'>
            <Col id='userListCol'>

            </Col>
          </Row>
        </div>
      </section>
      <Footer loggedIn={loggedIn} logout={logout}/>
    </div>
  )
}
