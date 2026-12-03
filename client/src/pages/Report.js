import React, { useCallback, useState } from 'react'
import '../css/pagesCSS/PageSetup.css'
import '../css/pagesCSS/Reports.css'
import Row from 'react-bootstrap/Row';
import Col from 'react-bootstrap/Col';
import Header from '../components/Header'
import Footer from '../components/Footer'
import ReportForm from '../components/ReportForm';
import { ALERT_BODY } from '../util/alertUtil';

export default function Report(
  {
    loggedIn,
    currentUser,
    logout,
    setError
  }
) {
  const [alertData, setAlertData] = useState({ALERT_BODY})
  const [loadingAlert, setLoadingAlert] = useState(false)//loading state

//=========REQUESTS/CALLBACKS====================  
  const addAlert = useCallback(async () => {
    setLoadingAlert(true)
    setError?.(null)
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
          alertData
        })
      })  
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        // throw new Error("");
      } 
      alert('New alert successfully added for admin verification')

    } catch (error) {
      setError()
      console.error();
      alert('Error Adding alert')
      
    }finally{
      setLoadingAlert(false)
    }
  },[alertData, setLoadingAlert, setError])
  return (
    <div id='pageContainer'>
      <Header heading={'REPORT'} currentUser={currentUser} loggedIn={loggedIn}/>
      <section id='reportSection1'>
         <Row id='addReportRow'>
      
        <Col id='addReportCol'>
          <div id='addReportPanal'>
            <ReportForm
              currentUser={currentUser}
              alertData={alertData}
              setAdlertData={setAlertData}
              loadingAlert={loadingAlert}
              addAlert={addAlert}
            />
          </div>
        </Col>
       
        
      </Row>
      </section>
      <Footer loggedIn={loggedIn} logout={logout}/>
    </div>
  )
}
