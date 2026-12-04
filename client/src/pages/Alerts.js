import React from 'react'
import '../css/pagesCSS/Alert.css'
import '../css/pagesCSS/PageSetup.css'
import Header from '../components/Header'
import Footer from '../components/Footer'
import AlertVerification from '../components/AlertVerification'
import useAlertList from '../hooks/useAlertList'

export default function Alerts(
   {
    loggedIn,
    currentUser,
    logout,
    setError
  }
) {
  // Verified alerts from GET /alerts/fetchVerified (read-only for all users)
  const list = useAlertList('/alerts/fetchVerified', setError)

  return (
    <div id='pageContainer'>
      <Header heading={'ALERTS'} currentUser={currentUser} loggedIn={loggedIn}/>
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
        />
      </section>
      <Footer loggedIn={loggedIn} logout={logout}/>
    </div>
  )
}
