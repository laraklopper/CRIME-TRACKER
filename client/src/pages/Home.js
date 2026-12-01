import React from 'react'
import '../css/pagesCSS/Home.css'
import '../css/pagesCSS/PageSetup.css'
import Row from 'react-bootstrap/Row';
import Col from 'react-bootstrap/Col';
import Header from '../components/Header'
import Footer from '../components/Footer'

export default function Home(
   {
    loggedIn,
    currentUser,
    logout
  }
) {
  return (
    <div id='pageContainer'>
      <Header heading={'DASHBOARD'} currentUser={currentUser} loggedIn={loggedIn}/>
      <section id='homePageSection'>
        <div>
          <Row>
        <Col>1 of 3</Col>
        <Col xs={6}>
          <span>
            <h4>WELCOME:</h4>
            <h4>{currentUser.username}</h4>
          </span>
        </Col>
        <Col>3 of 3</Col>
      </Row>
      <div>
        
      </div>
        </div>

      </section>
      <Footer loggedIn={loggedIn} logout={logout}/>
    </div>
  )
}
