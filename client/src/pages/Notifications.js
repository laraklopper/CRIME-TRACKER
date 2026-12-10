// Notifications.js
//IMPORT REQUIRED MODULES AND PACKAGES
import React, { useCallback, useEffect, useState } from 'react'
// IMPORT CSS STYLESHEETS
import '../css/pagesCSS/Notifications.css'
import '../css/pagesCSS/PageSetup.css'
import '../css/componentCSS/NotificationsList.css'
// IMPORT BOOTSTRAP COMPONENTS
import Row from 'react-bootstrap/Row';
import Col from 'react-bootstrap/Col';
import Stack from 'react-bootstrap/Stack';
import Button from 'react-bootstrap/Button';
// IMPORT CUSTOM COMPONENTS
import Header from '../components/Header'
import Footer from '../components/Footer'
import VerifyZoneManager from '../components/VerifyZoneManager'
import AdminRegisForm from '../components/AdminRegisForm'
import AlertVerification from '../components/AlertVerification'
import ExportAlerts from '../components/ExportAlerts'
// IMPORT REACT-ROUTER-DOM COMPONENTS:
import { NavLink } from 'react-router-dom'
// IMPORT HOOKS
import useAlertList from '../hooks/useAlertList'
import { BellRing } from 'lucide-react';
// IMPORT UTILITY FUNCTIONS
const {alertRequest, alertDownload} = require('../util/alertUtil')

//=====MAIN NOTIFICATIONS COMPONENT==========
export default function Notifications(//Export default Notifications.js component
    {//PROPS PASSED FROM PARENT COMPONENT (App.js)
        loggedIn,
        currentUser,
        logout,
        setError,
        setCurrentUser
    }
) {
const [managerRequests, setManagerRequests] = useState([])// Zones from GET /zones/managerRequests
const [viewAlerts, setViewAlerts] = useState(false)
const [showExport , setShowExport] = useState(false)
const toggleAlerts = () => setViewAlerts((prev) => !prev)
const toggleExportForm = () => setShowExport((prev) => !prev)
const userIsAdmin = Boolean(currentUser?.admin)

// Verified alerts from GET /alerts/fetchVerified (read-only for non-admin users)
const list = useAlertList('/alerts/fetchVerified', setError)
const { reload, filters } = list
const showAdminForm = currentUser?.adminOfferAvailable === true
// =============REQUESTS/USECALLBACKS===============

// GET /zones/managerRequests: zones the user has been asked to manage and has not answered yet
  const loadManagerRequests = useCallback(async (signal) => {
    try {
      const data = await alertRequest('/zones/managerRequests', { signal })
      setManagerRequests(Array.isArray(data.zones) ? data.zones : [])
    } catch (error) {
      if (error.name === 'AbortError') return
      setError?.(error.message)
      console.error('[ERROR: Notifications.js, loadManagerRequests]', error.message)
    }
  }, [setError])

  useEffect(() => {
    if (!loggedIn) return
    const controller = new AbortController()
    loadManagerRequests(controller.signal)
    return () => controller.abort()
  }, [loggedIn, loadManagerRequests])

  // Remove the answered request so the next one (if any) is shown
  const handleManagerAnswered = useCallback((zoneId) => {
    setManagerRequests((prev) => prev.filter((z) => z._id !== zoneId))
  }, [])
  const nextManagerRequest = managerRequests[0]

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

  /*GET /alerts/export?format=csv|xlsx&status=verified[&category][&severity] (admin only).
  Downloads the verified alerts that match the filters applied to the table, not just the current page.
  Returns true if the file was downloaded*/
  const exportAlerts = useCallback(async (format) => {
    try {
      const params = new URLSearchParams({ format, status: 'verified' })
      if (filters.category) params.set('category', filters.category)
      if (filters.severity) params.set('severity', filters.severity)
      await alertDownload(`/alerts/export?${params}`, `verified-alerts.${format}`)
      return true
    } catch (error) {
      setError?.(error.message)
      alert(error.message)
      console.error('[ERROR: Notifications.js, exportAlerts]', error.message)
      return false
    }
  }, [filters, setError])
//==================================
return (
    <div id='pageContainer' role='main' aria-labelledby='pageTitle'>
     {/* ----------Screen Reader Heading------------ */}
    <p className='visually-hidden' id='pageTitle'>NOTIFICATIONS PAGE</p>
    {/* Render the Header component with 'NOTIFACTIONS' as the heading */}
        <Header heading={'NOTIFICATIONS'} loggedIn={loggedIn} currentUser={currentUser}/>
        <Row id='eventRow'>
          <Col id='eventCol'>
            <div className='eventBar'>
              <div className='eventTrack'>
                <BellRing className='eventSlide' fill='#E0BF00' color='#000' aria-hidden='true' focusable='false'/>
              </div>
            </div>
          </Col>
        </Row>
        <section id='notificationSec1'>
        <div id='notificationsPanal'>
        {/* NOTIFICATIONS:
        - ZONE MANAGER VERIFICTION
        - NOTIFY USER IF THEY HAVE BEEN BANNED 
        - NOTIFY IF THERE IS A NEW ALERT IN THEIR CITY*/}
               <Row id='notifyRow1'>
                    <Col id='notifyCol1'/>
                    <Col xs={12} md={8} id='notifyCol2'>
                    <div id='notificationsListPanal'>
                      <Stack gap={3} id='notificationsStack'>
                        <div className="p-2" id='notifyHeadBlock'>
                          <h4 id='listHeading'>NOTIFICATIONS</h4>
                          {/* Conditional message if no Notifications exist */}
                          <p>NO CURRENT NOTIFICATIONS</p>
                        </div>
                        <div id='notifyUserBlock'>
                                      <ul className='notificationList'>
                                      <li className='notifyListItem'>
                                        <p className='listText'>NOTIFY IF THERE IS A NEW ALERT IN THEIR CITY</p>
                                      </li>
                                       <li className='notifyListItem'>
                                        <p className='listText'>NOTIFY USER IF THE USER IS BANNED</p>
                                      </li>
                                      {nextManagerRequest && (
                                        /* ACCEPT ZONE MANAGER FORM (one request at a time, oldest first) */
                                        <li className='notifyListItem'>
                                        <div id='managerNotification' className='listItemBlock' role='region' aria-labelledby='managerNotificationTitle'>
                                          <p id='managerNotificationTitle' className='notificationTitle'>
                                            ZONE MANAGER REQUEST
                                            <span className='notificationBadge' aria-label={`${managerRequests.length} pending`}>
                                              {managerRequests.length}
                                            </span>
                                          </p>
                                          <p className='infoText' id='managerNotificationMsg'>
                                            {nextManagerRequest.addedBy?.username
                                              ? `${nextManagerRequest.addedBy.username} has asked you `
                                              : 'An admin has asked you '}
                                            to manage the {nextManagerRequest.zoneDetails?.zoneType?.toLowerCase() || ''} zone {nextManagerRequest.zoneName}
                                            {nextManagerRequest.zoneDetails?.city ? ` in ${nextManagerRequest.zoneDetails.city}` : ''}.
                                          </p>
                                          <VerifyZoneManager
                                            key={nextManagerRequest._id}
                                            zone={nextManagerRequest}
                                            onAnswered={handleManagerAnswered}
                                            setError={setError}
                                          />
                                          {managerRequests.length > 1 && (
                                            <p className='infoText'>{managerRequests.length - 1} more zone manager request(s) waiting</p>
                                          )}
                                          
                                        </div>
                                        </li>
                                      )}
                                     
                                      </ul>
                                      {/*  */}
                                  
                        </div>
                        <div id='notifyAdminBlock'>
                      {/* ADMIN NOTIFICATIONS
                      - STATE IF THERE ARE UNVERIFIED ALERTS
                      - ADMIN REGISTRATION FORM*/}
                     <ul className='notificationList'>
                <li className='notifyListItem'>
                  <span className='listItemSpan'>
                    <p className='listText'>NOTIFY ADMIN USER IF THERE ARE NEW UNVERIFIED ALERTS</p>
                    <NavLink to={'/manageAlerts'} className='pageLink' id='listLink1'>MANAGE ALERTS</NavLink>
                  </span>
                </li>
                 <li className='notifyListItem'>
                  <span className='listItemSpan'>
                    <p className='listText'>NOTIFY ADMIN USER IF THERE IS A NEW ALERT CATEGORY</p>
                    <NavLink to={'/manageAlerts'} className='pageLink' id='listLink'>MANAGE ALERTS</NavLink>
                  </span>
                </li>
          {/* TOGGLE THE ADMIN REGISTRATION FORM*/}
        {showAdminForm && (
          <li id='adminRegisPanal' className='notifyListItem'>
                  <div id='adminRegisDiv'>
                    <AdminRegisForm
                      setCurrentUser={setCurrentUser}
                      setError={setError}
                    />
            </div>
              </li>
            )}
            </ul>
        
            </div>
                      </Stack>
                      </div>
                    </Col>
                    <Col id='notifyCol3'/>
                </Row>      
        </div>
        
        </section>
        {/* ================
        ============= */}
        <section id='notificationSec2'>
        <div id='alertsListPanal'>
        <Row id='toggleAlertsRow'>
        <Col id='toggleAlertsCol1'/>
        <Col xs={5} id='toggleAlertsCol2'>
            <Button
            variant='light'
            id='toggleAlertsBtn'
            onClick={toggleAlerts}
            aria-label={viewAlerts ? 'Hide Alerts' : 'Show Alerts'}
            aria-pressed={viewAlerts}
            aria-expanded={viewAlerts}
            aria-controls='alertsDataPanal'
            >
              {viewAlerts ? 'Hide Alerts' : 'Show Alerts'}
            </Button>
        </Col>
        <Col id='toggleAlertsCol3'/>
      </Row>
              <div id='alertsContainer' role='region'>
                {viewAlerts && (
                  <div id='alertsDataPanal'>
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
                  <Row id='usersLinkRow'>
                    <Col id='usersLinkCol1'/>
                 <Col xs={6} id='usersLinkCol2'>
                  <span className='linkSpan'>
                    <p>CONTACT OTHER USERS FOR INFORMATION:</p>
                    <NavLink to={'/profile'} className='pageLink'>PROFILE</NavLink>
                  </span>
                 </Col>
                 <Col id='usersLinkCol3'/>
                  </Row>
                  </div>
                )}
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
                onExport={exportAlerts}
                filters={filters}
                status='verified'/>
              </Col>
                <Col id='exportFormCol3'/>
            </Row>
                          </div>
                        )}
              </div>
   </div>
        </section>
        <Footer loggedIn={loggedIn} logout={logout}/>
    </div>
  )
}
