//ManageAlerts.js
import React, { useCallback, useState } from 'react'
import '../css/pagesCSS/Alert.css'
import '../css/pagesCSS/AdminAlerts.css'
import '../css/componentCSS/AlertList.css'
import Row from 'react-bootstrap/Row';
import Col from 'react-bootstrap/Col';
import Button from 'react-bootstrap/Button';
import Header from '../components/Header'
import Footer from '../components/Footer'
import AlertVerification from '../components/AlertVerification'
import CategoryManager from '../components/CategoryManager'
import useAlertList from '../hooks/useAlertList'
import { alertRequest } from '../util/alertUtil'
import { FolderLock } from 'lucide-react';
import { NavLink } from 'react-router-dom';

// =======MAIN (Admin Only) MANAGE ALERT COMPONENT=======//
export default function ManageAlerts(//Export default ManageAlerts.js component
   {//PROPS PASSED FROM PARENT COMPONENT(App.js)
    loggedIn,
    currentUser,
    logout,
    setError
  }
) {
  // ==============STATE VARIABLES====================
  const [categoryDisplay, setCategoryDisplay] = useState(false)

  const toggleCategories = () => setCategoryDisplay((prev) => !prev)
  // Unverified (pending) alerts from GET /alerts/fetchPending (admin only)
  const list = useAlertList('/alerts/fetchPending', setError)
  const { reload } = list

  // PATCH /alerts/verify/:id. Returns true if the alert was verified
  const verifyAlert = useCallback(async (id) => {
    try {
      const data = await alertRequest(`/alerts/verify/${id}`, { method: 'PATCH' })
      alert(data.message || 'Alert verified.')
      reload()// The verified alert drops off the unverified list
      return true
    } catch (error) {
      setError?.(error.message)
      alert(error.message)
      console.error('[ERROR: ManageAlerts.js, verifyAlert]', error.message)
      return false
    }
  }, [reload, setError])

  // DELETE /alerts/delete/:id after a confirm. Returns true if the alert was deleted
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
      console.error('[ERROR: ManageAlerts.js, deleteAlert]', error.message)
      return false
    }
  }, [reload, setError])

  //=====================JSX RENDERING====================
  return (
    <div id='pageContainer' role='main' aria-labelledby='pageTitle'>
    {/* ----------Screen Reader Header---------- */}
    <p className='visually-hidden' id='pageTitle'>Admin only Alert Management page</p>
      <Header heading={'MANAGE ALERTS'} loggedIn={loggedIn} currentUser={currentUser}/>
      <Row id='eventRow'>
        <Col id='eventCol'>
          <div className='eventBar'>
            <div className='eventTrack'>
              <FolderLock style={{fill: '#f4f4d6', color: '#000'}} size={32} className='eventSlide' aria-hidden='true' focusable='false'/>
            </div>
          </div>
        </Col>
      </Row>
      {/* =============
      SECTION 1: Unverified Alerts list + Link to main Alerts Page
      ============= */}
      <section id='manageAlertSec1'>
        <div id='alertVerificationDiv'>
          <AlertVerification
          mode='admin'
          title='UNVERIFIED ALERTS LIST'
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
          onVerify={verifyAlert}
          onDelete={deleteAlert}
          currentUser={currentUser}
          />
        </div>
          <Row id='alertLinkRow'>
          <Col id='alertLinkCol1'/>
          <Col id='alertLinkCol2' xs={5}>
        <NavLink to={'/alerts'} className='pageLink'>ALERTS</NavLink>
          </Col>
        <Col id='alertLinkCol3'/>
      </Row>
      </section>
      {/*========================
      SECTION 2: Categories + category management list + toggle categories Button
      ============== */}
      <section id='manageAlertSec2'>
        <div id='categoryManageDiv'>
           <Row id='toggleCategoryRow'>
        <Col id='toggleCategoryCol1'/>
        <Col xs={5} id='toggleCategoryCol2'>
          <div id='toggleListDiv'>
            <Button
            variant='light'
            id='toggleCategoryBtn'
            type='button'
            onClick={toggleCategories}
            // ARIA ATTRIBUTES:
            aria-label={categoryDisplay ? 'Hide Categories' : 'Manage Categories'}
            aria-pressed={categoryDisplay}
            >
              {categoryDisplay ? 'Hide Categories' : 'Manage Categories'}
            </Button>
          </div>
        </Col>
        <Col id='toggleCategoryCol3'/>
      </Row>
         {/* Activate categories added through IF OTHER on ReportForm.js */}
          {categoryDisplay && (
            <Row id='categoriesRow'>
              <Col id='categoriesCol'>
<CategoryManager setError={setError}/>
              </Col>
            </Row>
          )}      
        </div>
      </section>
      {/* =========FOOTER================= */}
      <Footer loggedIn={loggedIn} logout={logout}/>
    </div>
  )
}
