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
import { dateDisplay } from '../util/dateUtil'
const {alertRequest, alertDownload} = require('../util/alertUtil')

// Empty result of GET /alerts/notifications (used before the first load and on errors)
const EMPTY_NOTIFICATIONS = Object.freeze({ city: '', cityAlerts: [], cityAlertCount: 0, admin: null })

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
const [notifications, setNotifications] = useState(EMPTY_NOTIFICATIONS)// Result of GET /alerts/notifications
const [notificationsLoading, setNotificationsLoading] = useState(true)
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

  /*GET /alerts/notifications: new verified alerts in the user's city, plus
  the number of unverified alerts and new (inactive) categories for admin users*/
  const loadNotifications = useCallback(async (signal) => {
    setNotificationsLoading(true)
    try {
      const data = await alertRequest('/alerts/notifications', { signal })
      setNotifications({
        city: data.city || '',
        cityAlerts: Array.isArray(data.cityAlerts) ? data.cityAlerts : [],
        cityAlertCount: Number(data.cityAlertCount) || 0,
        admin: data.admin || null,
      })
    } catch (error) {
      if (error.name === 'AbortError') return
      setNotifications(EMPTY_NOTIFICATIONS)
      setError?.(error.message)
      console.error('[ERROR: Notifications.js, loadNotifications]', error.message)
    }
    setNotificationsLoading(false)
  }, [setError])

  useEffect(() => {
    if (!loggedIn) return
    const controller = new AbortController()
    loadManagerRequests(controller.signal)
    loadNotifications(controller.signal)
    return () => controller.abort()
  }, [loggedIn, loadManagerRequests, loadNotifications])

  // Remove the answered request so the next one (if any) is shown
  const handleManagerAnswered = useCallback((zoneId) => {
    setManagerRequests((prev) => prev.filter((z) => z._id !== zoneId))
  }, [])
  const nextManagerRequest = managerRequests[0]

  // Open the VERIFIED ALERTS table and scroll down to it
  const showVerifiedAlerts = () => {
    setViewAlerts(true)
    document.getElementById('notificationSec2')?.scrollIntoView({ behavior: 'smooth' })
  }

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
      console.error('[ERROR: Notifications.js, deleteAlert]', error.message)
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
      console.error('[ERROR: Notifications.js, confirmAlert]', error.message)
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
      console.error('[ERROR: Notifications.js, unconfirmAlert]', error.message)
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

  // =============NOTIFICATION VALUES===============
  // Ban notice: isCurrentlyBanned is a userSchema virtual (false once the 'until' date has passed)
  const ban = currentUser?.ban
  const userIsBanned = currentUser?.isCurrentlyBanned ?? (ban?.isBanned === true && (!ban.until || new Date(ban.until) > new Date()))
  const { city, cityAlerts, cityAlertCount, admin } = notifications
  const pendingAlerts = admin?.pendingAlerts || 0
  const newCategories = admin?.newCategories || []
  const showAdminNotifications = userIsAdmin && Boolean(admin) && (pendingAlerts > 0 || newCategories.length > 0)
  const hasNotifications = userIsBanned || cityAlertCount > 0 || Boolean(nextManagerRequest)
    || showAdminNotifications || showAdminForm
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
        - USER IS BANNED
        - NEW ALERTS IN THE USER'S CITY
        - ZONE MANAGER REQUESTS
        - ADMIN: UNVERIFIED ALERTS / NEW ALERT CATEGORIES
        - ADMIN REGISTRATION OFFER*/}
               <Row id='notifyRow1'>
                    <Col id='notifyCol1'/>
                    <Col xs={12} md={8} id='notifyCol2'>
                    <div id='notificationsListPanal'>
                      <Stack gap={3} id='notificationsStack'>
                        <div className="p-2" id='notifyHeadBlock'>
                          <h4 id='listHeading'>NOTIFICATIONS</h4>
                          {/* Conditional message while loading / if no Notifications exist */}
                          {notificationsLoading && !hasNotifications && (
                            <p id='noNotificationsMsg' role='status'>LOADING NOTIFICATIONS...</p>
                          )}
                          {!notificationsLoading && !hasNotifications && (
                            <p id='noNotificationsMsg' role='status'>NO CURRENT NOTIFICATIONS</p>
                          )}
                        </div>
                        <div id='notifyUserBlock'>
                          <ul className='notificationList'>
                            {/* BANNED USER NOTICE */}
                            {userIsBanned && (
                              <li className='notifyListItem'>
                                <div id='banNotification' className='notificationBlock' role='alert' aria-labelledby='banNotificationTitle'>
                                  <p id='banNotificationTitle' className='notificationTitle'>ACCOUNT BANNED</p>
                                  <p className='infoText'>
                                    {ban?.until
                                      ? `Your account has been banned until ${dateDisplay(ban.until)}.`
                                      : 'Your account has been banned permanently.'}
                                  </p>
                                  {ban?.reason && <p className='infoText'>REASON: {ban.reason}</p>}
                                  <p className='infoText'>While banned you cannot report or confirm alerts.</p>
                                </div>
                              </li>
                            )}
                            {/* NEW ALERTS IN THE USER'S CITY */}
                            {cityAlertCount > 0 && (
                              <li className='notifyListItem'>
                                <div id='cityNotification' className='notificationBlock' role='region' aria-labelledby='cityNotificationTitle'>
                                  <p id='cityNotificationTitle' className='notificationTitle'>
                                    NEW ALERTS IN {city.toUpperCase()}
                                    <span className='notificationBadge' aria-label={`${cityAlertCount} new`}>
                                      {cityAlertCount}
                                    </span>
                                  </p>
                                  <ul className='cityAlertList'>
                                    {cityAlerts.map((a) => (
                                      <li key={a._id} className='cityAlertItem'>
                                        <span className={`severityTag severity-${a.severity}`}>{a.severity?.toUpperCase()}</span>
                                        <span className='cityAlertText'>
                                          <strong>{a.title}</strong>
                                          {a.category?.name ? ` (${a.category.name})` : ''}
                                          {a.address ? ` - ${a.address}` : ''}
                                          {a.alertDate ? `, ${dateDisplay(a.alertDate)}` : ''}
                                        </span>
                                      </li>
                                    ))}
                                  </ul>
                                  {cityAlertCount > cityAlerts.length && (
                                    <p className='infoText'>{cityAlertCount - cityAlerts.length} more new alert(s) in {city}</p>
                                  )}
                                  <Button variant='light' className='notifyBtn' onClick={showVerifiedAlerts} aria-controls='alertsDataPanal'>
                                    VIEW ALERTS
                                  </Button>
                                </div>
                              </li>
                            )}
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
                        </div>
                        {(showAdminNotifications || showAdminForm) && (
                        <div id='notifyAdminBlock'>
                          {/* ADMIN NOTIFICATIONS
                          - UNVERIFIED ALERTS
                          - NEW ALERT CATEGORIES (from IF OTHER, inactive until an admin activates them)
                          - ADMIN REGISTRATION FORM (non-admin users who qualify)*/}
                          <ul className='notificationList'>
                            {showAdminNotifications && pendingAlerts > 0 && (
                              <li className='notifyListItem'>
                                <span className='listItemSpan'>
                                  <p className='listText'>
                                    {pendingAlerts} UNVERIFIED ALERT{pendingAlerts === 1 ? '' : 'S'} WAITING FOR VERIFICATION
                                  </p>
                                  <NavLink to={'/manageAlerts'} className='pageLink' id='listLink1'>MANAGE ALERTS</NavLink>
                                </span>
                              </li>
                            )}
                            {showAdminNotifications && newCategories.length > 0 && (
                              <li className='notifyListItem'>
                                <span className='listItemSpan'>
                                  <p className='listText'>
                                    NEW ALERT CATEGOR{newCategories.length === 1 ? 'Y' : 'IES'} WAITING FOR REVIEW:{' '}
                                    {newCategories.map((c) => c.name).join(', ')}
                                  </p>
                                  <NavLink to={'/manageAlerts'} className='pageLink' id='listLink2'>MANAGE ALERTS</NavLink>
                                </span>
                              </li>
                            )}
                            {/* ADMIN REGISTRATION FORM */}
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
                        )}
                      </Stack>
                      </div>
                    </Col>
                    <Col id='notifyCol3'/>
                </Row>
        </div>

        </section>
        {/* ================
        VERIFIED ALERTS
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
