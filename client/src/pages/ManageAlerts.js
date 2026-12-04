import React, { useCallback } from 'react'
import '../css/pagesCSS/Alert.css'
import Header from '../components/Header'
import Footer from '../components/Footer'
import AlertVerification from '../components/AlertVerification'
import CategoryManager from '../components/CategoryManager'
import useAlertList from '../hooks/useAlertList'
import { alertRequest } from '../util/alertUtil'

export default function ManageAlerts(
   {
    loggedIn,
    currentUser,
    logout,
    setError
  }
) {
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

  return (
    <div id='pageContainer'>
      <Header heading={'MANAGE ALERTS'} loggedIn={loggedIn} currentUser={currentUser}/>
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
          onVerify={verifyAlert}
          onDelete={deleteAlert}
          />
          {/* Activate categories added through IF OTHER on ReportForm.js */}
          <CategoryManager setError={setError}/>
        </div>
      </section>
      <Footer loggedIn={loggedIn} logout={logout}/>
    </div>
  )
}
