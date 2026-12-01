import React from 'react'
import Header from '../components/Header'

export default function Report(
  {
    loggedIn,
    currentUser,
    logout
  }
) {
  return (
    <div>
      <Header heading={'REPORT'} currentUser={currentUser} loggedIn={loggedIn}/>
    </div>
  )
}
