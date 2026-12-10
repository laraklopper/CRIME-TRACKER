import React, { useCallback, useEffect, useState } from 'react'
import '../css/pagesCSS/PageSetup.css'
import '../css/pagesCSS/Reports.css'
import Row from 'react-bootstrap/Row';
import Col from 'react-bootstrap/Col';
import Header from '../components/Header'
import Footer from '../components/Footer'
import ReportForm from '../components/ReportForm';
import { newAlertBody, validateAlertData, buildAlertFormData, isOtherCategory, alertRequest } from '../util/alertUtil';
import AlertsMsg from '../components/AlertsMsg';
import { FileLock } from 'lucide-react';

export default function Report(
  {
    loggedIn,
    currentUser,
    logout,
    setError
  }
) {
  const [alertData, setAlertData] = useState(newAlertBody)// Form data with today's date filled in
  const [loadingAlert, setLoadingAlert] = useState(false)//loading state
  const [categories, setCategories] = useState([])// Categories for the CATEGORY select
  const [zones, setZones] = useState([])// Active zones for the ZONE select

//=========REQUESTS/CALLBACKS====================
  /*Fetch the active categories from GET /alerts/categories
  so the user can pick one in the CATEGORY select*/
  useEffect(() => {
    const controller = new AbortController()
    const fetchCategories = async () => {
      const token = localStorage.getItem('token')
      if (!token) return
      try {
        const response = await fetch('http://localhost:3001/alerts/categories', {
          method: 'GET',
          mode: 'cors',
          headers: { 'Authorization': `Bearer ${token}` },
          signal: controller.signal
        })
        const data = await response.json().catch(() => ({}));
        if (!response.ok) {
          const errorMessage = data.message || 'Failed to load categories.'
          setError?.(errorMessage)
          console.error('[ERROR: Report.js, fetchCategories]', errorMessage)
          return
        }
        setCategories(data.categories || [])
      } catch (error) {
        if (error.name === 'AbortError') return// Component unmounted
        setError?.('Unable to reach the server. Please try again.')
        console.error('[ERROR: Report.js, fetchCategories]', error?.message)
      }
    }
    fetchCategories()
    return () => controller.abort()
  }, [setError])

  /*Fetch the zones from GET /zones/fetchZones for the optional ZONE select.
  Admins receive every zone, so only active zones are kept*/
  useEffect(() => {
    const controller = new AbortController()
    const fetchZones = async () => {
      if (!localStorage.getItem('token')) return
      try {
        const data = await alertRequest('/zones/fetchZones', { signal: controller.signal })
        setZones((Array.isArray(data.zones) ? data.zones : []).filter((zone) => zone.isActive !== false))
      } catch (error) {
        if (error.name === 'AbortError') return// Component unmounted
        setError?.(error.message)
        console.error('[ERROR: Report.js, fetchZones]', error.message)
      }
    }
    fetchZones()
    return () => controller.abort()
  }, [setError])

  // Reset the form to a blank report with today's date
  const resetAlertForm = useCallback(() => {
    setAlertData(newAlertBody())
  }, [])

  /*Send the report to POST /alerts/report as multipart/form-data (so photos can be included).
  The server takes reportedBy from the JWT. If 'Other' is selected, otherCategory is sent and
  the server adds it to the categories. Returns true if the alert was added*/
  const addAlert = useCallback(async () => {
    setError?.(null)// Clear old errors

    // Conditional rendering to stop if any field is invalid
    const validationError = validateAlertData(alertData, { isOther: isOtherCategory(categories, alertData.category) })
    if (validationError) {
      setError?.(validationError)
      alert(validationError)
      return false
    }

    const token = localStorage.getItem('token')
    //Conditional rendering to check if token exists
    if (!token) {
      const msg = 'User is not authenticated. Please log in again.'
      setError?.(msg)
      alert(msg)
      return false
    }

    setLoadingAlert(true)// Display loading state while saving
    try {
      const response = await fetch('http://localhost:3001/alerts/report', {
        method: 'POST',//HTTP request method
        mode: 'cors',
        headers: {
          // No Content-Type: the browser sets multipart/form-data with the boundary
          'Authorization': `Bearer ${token}`// Attach JWT token for authorization
        },
        body: buildAlertFormData(alertData)
      })
      const data = await response.json().catch(() => ({}));// Safely parse JSON
      /* Conditional rendering to check if the response
         is not successful (status code is not in the range 200-299)*/
      if (!response.ok) {
        const errorMessage = data.message || 'Failed to add alert.'
        setError?.(errorMessage)
        console.error('[ERROR: Report.js, addAlert]', errorMessage)
        alert(errorMessage)
        return false
      }

      console.log('[SUCCESS: Report.js] Alert added', data.alert?._id)
      alert(data.message || 'New alert successfully added for admin verification.')
      resetAlertForm()// Clear the form for the next report
      return true
    } catch (error) {
      const msg = 'Unable to reach the server. Please try again.'
      setError?.(msg)
      console.error('[ERROR: Report.js, addAlert]', error?.message)
      alert(msg)
      return false
    } finally {
      setLoadingAlert(false)// Always re-enable the form, whatever the outcome
    }
  },[alertData, categories, setError, resetAlertForm])

  return (
    <div id='pageContainer' aria-labelledby='pageTitle'>
    {/* ----------Screen Reader Heading------------ */}
    <p className='visually-hidden' id='pageTitle'>Report page</p>
    {/* ============HEADER================== */}
    {/* Render the Header.js component with 'REPORT' as the heading */}
      <Header heading={'REPORT'} currentUser={currentUser} loggedIn={loggedIn}/>
      {/* ======EVENT/ANIMATION=========== */}
      <Row id='eventRow'>
        <Col id='eventCol'>
          <div className='eventBar'>
            <div className='eventTrack'>
              <FileLock style={{fill: '#f4f4d6', color: '#000'}} size={32} className='eventSlide' aria-hidden='true' focusable='false'/>
            </div>
          </div>
        </Col>
      </Row>
      {/* ================
      SECTION 1
      ============= */}
      <section id='reportSection1'>
      <div id='addReportPanal'>
   <Row id='addReportRow'>
   <Col id='addReportCol1' xs={0}/>
        <Col id='addReportCol2' xs={12} md='10'>
          <div id='addReportBlock'>
            <ReportForm
              currentUser={currentUser}
              alertData={alertData}
              setAlertData={setAlertData}
              resetAlertForm={resetAlertForm}
              categories={categories}
              zones={zones}
              loadingAlert={loadingAlert}
              addAlert={addAlert}
            />
          </div>
        </Col>
        <Col id='addReportCol3' xs={0}/>
      </Row>
      <Row id='alertFormRow'>
        <Col id='alertFormCol1'/>
        <Col id='alertFormCol2' md='10'>
          <AlertsMsg currentUser={currentUser}/>
        </Col>
        <Col id='alertFormCol3'/>
      </Row>
      </div>      
      </section>
      <Footer loggedIn={loggedIn} logout={logout}/>
    </div>
  )
}
