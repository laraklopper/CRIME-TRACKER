import React, { useEffect, useState } from 'react'
import '../css/componentCSS/Tables.css'
import { alertRequest } from '../util/alertUtil'

/* Lists the users who consented to share details with other users.
Data comes from GET /users/consentList, which only sends the details each user
consented to share (consentToShare). Details without consent show as NOT SHARED */

const NOT_SHARED = 'NOT SHARED'

// One label/value line inside a table cell
function DataLine({ label, value }) {
  return (
    <span className='tableDataSpan'>
      <p className='formDetailsLabel'>{label}</p>
      <p className='formDetailsValue'>{value || 'N/A'}</p>
    </span>
  )
}

export default function UserConsentList() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const controller = new AbortController()
    const fetchUsers = async () => {
      try {
        const data = await alertRequest('/users/consentList', { signal: controller.signal })
        setUsers(Array.isArray(data.users) ? data.users : [])
        setError('')
      } catch (err) {
        if (err.name === 'AbortError') return
        console.error('[ERROR: UserConsentList.js]', err.message)
        setError(err.message || 'Unable to load user data.')
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }
    fetchUsers()
    return () => controller.abort()// Cancel the request if the list is hidden before it finishes
  }, [])

  // Message row used while loading, on error or when no users gave consent
  const messageRow = (message, role) => (
    <tr>
      <td colSpan={5} role={role}>{message}</td>
    </tr>
  )

  return (
    <div className='userConsentWrapper'>
      <table id='userConsentTable' aria-busy={loading}>
        <thead>
          <tr>
            <th colSpan={5}>USERS</th>
          </tr>
          <tr>
            <th scope='col'>USERNAME:</th>
            <th scope='col'>FULL NAME:</th>
            <th scope='col'>CONTACT DETAILS:</th>
            <th scope='col'>ADDRESS:</th>
            <th scope='col'>RESIDENTIAL STATUS:</th>
          </tr>
        </thead>
        <tbody>
          {/* ONLY SHOW THE USERNAME and the data where consent was given by the user */}
          {loading && messageRow('LOADING USERS...', 'status')}
          {!loading && error && messageRow(error, 'alert')}
          {!loading && !error && users.length === 0 && messageRow('NO USERS HAVE CONSENTED TO SHARING THEIR DATA', 'status')}
          {!loading && !error && users.map((user) => {
            const { _id, username, fullName, contactDetails, address, residentialStatus } = user
            return (
              <tr key={_id}>
                <th scope='row'>{username}</th>
                <td>
                  {fullName
                    ? `${fullName.firstName} ${fullName.lastName}`.trim() || 'N/A'
                    : <i>{NOT_SHARED}</i>}
                </td>
                <td>
                  {contactDetails ? (
                    <div className='consentContact'>
                      <DataLine label='EMAIL:' value={contactDetails.email}/>
                      <DataLine label='CONTACT NUMBER:' value={contactDetails.contactNumber}/>
                    </div>
                  ) : <i>{NOT_SHARED}</i>}
                </td>
                <td>
                  {address ? (
                    <div className='consentAddress'>
                      <DataLine label='STREET ADDRESS:' value={address.streetAddress}/>
                      <DataLine label='ADDRESS LINE 2:' value={address.line2}/>
                      <DataLine label='CITY/TOWN:' value={address.city}/>
                      <DataLine label='PROVINCE:' value={address.province}/>
                    </div>
                  ) : <i>{NOT_SHARED}</i>}
                </td>
                <td>
                  {residentialStatus !== undefined
                    ? residentialStatus || 'N/A'
                    : <i>{NOT_SHARED}</i>}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
