import React, { useCallback, useState } from 'react'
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
    logout,
    setError
  }
) {
  const [alertData, setAlertData] = useState({
    title: '',
    description: '',
    category: '',
    severity: '',
    location: '',
    address: '',
    reportedBy:'',
    anonymous: false,
    date: '',
    media: '',
    // isVerified: false
  })
  const [loadingAlert, setLoadingAlert] = useState(false)//loading state

  const alertBody = {
    title: alertData.title,
    description: alertData.description,
    category: alertData.category,
    severity: alertData.severity,
    location: alertData.location,
    address: alertData.address,
    reportedBy: alertData.reportedBy,
    anonymous: alertData.anonymous,
    date: alertData.date,
    media: alertData.media
  }
  const addAlert = useCallback(async () => {
    try {
      const token = localStorage.getItem('token')
      const response = await fetch('http://localhost:3001/alert/report',{
        method: 'POST',
        mode: 'cors',
        headers: {
          'Content-Type':'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          alertBody
        })
      })  
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error("");
        
      } else {
        
      }
      
    } catch (error) {
      setError()
    }
  },[])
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
