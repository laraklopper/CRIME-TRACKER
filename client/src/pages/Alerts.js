import React from 'react'
import Header from '../components/Header'

export default function Alerts(
   {
    loggedIn,
    currentUser
  }
) {
  return (
    <div>
      <Header heading={'ALERTS'} currentUser={currentUser} loggedIn={loggedIn}/>
    </div>
  )
}
