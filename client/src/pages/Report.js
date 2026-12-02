import React from 'react'
import '../css/pagesCSS/PageSetup.css'
import '../css/pagesCSS/Reports.css'
import Row from 'react-bootstrap/Row';
import Col from 'react-bootstrap/Col';
import Header from '../components/Header'
import Footer from '../components/Footer'
import ReportForm from '../components/ReportForm';

export default function Report(
  {
    loggedIn,
    currentUser,
    logout
  }
) {
  return (
    <div id='pageContainer'>
      <Header heading={'REPORT'} currentUser={currentUser} loggedIn={loggedIn}/>
      <section id='reportSection1'>
         <Row id='addReportRow'>
      
        <Col id='addReportCol'>
          <div id='addReportPanal'>
            <ReportForm
              currentUser={currentUser}
            />
          </div>
        </Col>
       
        
      </Row>
      </section>
      <Footer loggedIn={loggedIn} logout={logout}/>
    </div>
  )
}
