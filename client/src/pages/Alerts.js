// Alert.js
//IMPORT REQUIRED MODULES AND PACKAGES
import React, { useCallback, useState } from 'react'
// IMPORT CSS STYLESHEETS
import '../css/pagesCSS/Alert.css'
import '../css/componentCSS/AlertList.css'
import '../css/pagesCSS/PageSetup.css'
// IMPORT BOOTSTRAP COMPONENTS
import Row from 'react-bootstrap/Row';
import Col from 'react-bootstrap/Col';
import Stack from 'react-bootstrap/Stack';
import Button from 'react-bootstrap/Button';
// IMPORT CUSTOM COMPONENTS
import Header from '../components/Header'
import Footer from '../components/Footer'
import AlertVerification from '../components/AlertVerification'
import useAlertList from '../hooks/useAlertList'
// IMPORT UTILITY FUNCTIONS
import { alertRequest } from '../util/alertUtil'
import { ShieldExclamationPoint } from 'lucide-react'
import ExportAlerts from '../components/ExportAlerts';
import { NavLink } from 'react-router-dom';

//====MAIN ALERT FUNCTION COMPONENT========
export default function Alerts(
   {//PROPS PASSED FROM PARENT COMPONENT (App.js)
    loggedIn,
    currentUser,
    logout,
    setError
  }
) {
  const [showExport , setShowExport] = useState(false)

  const toggleExportForm = () => setShowExport((prev) => !prev)

  // Verified alerts from GET /alerts/fetchVerified (read-only for non-admin users)
  const list = useAlertList('/alerts/fetchVerified', setError)
  const { reload } = list
  const userIsAdmin = Boolean(currentUser?.admin)

  // DELETE /alerts/delete/:id after a confirm (admin only). Returns true if the alert was deleted
  const deleteAlert = useCallback(async (id) => {
    if (!window.confirm('Are you sure you want to delete this alert? This cannot be undone.')) return false
    try {
      const data = await alertRequest(`/alerts/delete/${id}`, { method: 'DELETE' })
      alert(data.message || 'Alert deleted.')
      reload()
      return true
    } catch (error) {
      setError?.(error.message)
      alert(error.message)
      console.error('[ERROR: Alerts.js, deleteAlert]', error.message)
      return false
    }
  }, [reload, setError])

  // PATCH /alerts/confirm/:id (any logged in user, once per alert). Returns true if confirmed
  const confirmAlert = useCallback(async (id) => {
    try {
      await alertRequest(`/alerts/confirm/${id}`, { method: 'PATCH' })
      reload()// Refresh confirmationCount and confirmedByMe
      return true
    } catch (error) {
      setError?.(error.message)
      alert(error.message)
      console.error('[ERROR: Alerts.js, confirmAlert]', error.message)
      return false
    }
  }, [reload, setError])

  // PATCH /alerts/unconfirm/:id (removes the user's own confirmation). Returns true if removed
  const unconfirmAlert = useCallback(async (id) => {
    try {
      await alertRequest(`/alerts/unconfirm/${id}`, { method: 'PATCH' })
      reload()// Refresh confirmationCount and confirmedByMe
      return true
    } catch (error) {
      setError?.(error.message)
      alert(error.message)
      console.error('[ERROR: Alerts.js, unconfirmAlert]', error.message)
      return false
    }
  }, [reload, setError])

  return (
    <div id='pageContainer' role='main' aria-labelledby='pageTitle'>
    {/* ----------Screen Reader Heading------------ */}
    <p className='visually-hidden' id='pageTitle'>Main alerts page</p>
    {/* ============HEADER================== */}
    {/* Render the Header.js component with 'ALERTS' as the heading */}
      <Header heading={'ALERTS'} currentUser={currentUser} loggedIn={loggedIn}/>
      {/* EVENT ANIMATION */}
      <Row id='eventRow' role='presentation'>
        <Col id='eventCol'>
          <div className='eventBar'>
            <div className='eventTrack'>
              <ShieldExclamationPoint aria-hidden='true' style={{fill: 'orange'}} focusable='false' className='eventSlide' size={32} color='#000'/>
            </div>
          </div>
        </Col>
      </Row>
      {/* SECTION 1 */}
      <section id='alertsSec1'>
        <AlertVerification
        mode='public'
        title='VERIFIED ALERTS'
        alerts={list.alerts}
        loading={list.loading}
        page={list.page}
        totalPages={list.totalPages}
        total={list.total}
        pageSize={list.pageSize}
        onPageChange={list.setPage}
        onPageSizeChange={list.changePageSize}
        filters={list.filters}
        onFilterChange={list.applyFilters}
        userIsAdmin={userIsAdmin}
        onDelete={userIsAdmin ? deleteAlert : undefined}
        onConfirm={confirmAlert}
        onUnconfirm={unconfirmAlert}
        currentUser={currentUser}
        />
        {userIsAdmin && (
          <Row id='toggleExportRow'>
        <Col id='toggleExportCol1'/>
        <Col xs={5} id='toggleExportCol2'>
          <Button
          variant='light'
          id='toggleExportBtn'
          onClick={toggleExportForm}
          // ARIA-ATTRIBUTES:
          aria-label={showExport ? 'Hide Form' : 'Export Alerts'}
          aria-pressed={showExport}
          aria-expanded={showExport}
          aria-controls='exportFormPanal'
          >
            {showExport ? 'Hide Form' : 'Export Alerts'}
          </Button>
        </Col>
        <Col id='toggleExportCol3'/>
      </Row>
        )}
        {showExport && (
          <div id='exportFormPanal'>
            <Row id='exportFormRow'>
              <Col id='exportFormCol1'/>
              <Col xs={12} md={10} id='exportFormCol2'>
                <ExportAlerts
                  setError={setError}
                  filters={list.filters}
                  status='verified'
                />
              </Col>
              <Col id='exportFormCol3'/>
            </Row>
          </div>
        )}
        <Row id='usersLinkRow'>
        <Col id='usersLinkCol1'/>
        <Col xs={6} id='usersLinkCol2'>
        <Stack direction="horizontal" gap={3} id='profileLinkStack'>
      <div className="p-2">
        <p>CONTACT OTHER USERS FOR INFORMATION:</p>
      </div>
      <div className="p-2">
        <NavLink to={'/profile'} className='pageLink'>PROFILE</NavLink>
      </div>
    </Stack>
        </Col>
        <Col id='usersLinkCol3'/>
      </Row>
      </section>
      <Footer loggedIn={loggedIn} logout={logout}/>
    </div>
  )
}
