import React, { useCallback, useState } from 'react'
import Stack from 'react-bootstrap/Stack';
import Button from 'react-bootstrap/Button';
import { ADMIN_STATUS } from '../util/userUtil';
import { ShieldUser, X } from 'lucide-react';
export default function AdminRegisForm({
    setError,
    exitAdminForm,
    setCurrentUser,
}) {
    const [adminStatus, setAdminStatus] = useState('')
    const [submitting, setSubmitting] = useState(false)

    const setAdmin = useCallback(async () => {
       try {
        const token = localStorage.getItem('token');//Retrieve token from localStorage
          if(!token) return;
          //Send a PATCH request to the '/auth/setAdmin' endpoint
          const response = await fetch('http://localhost:3001/auth/setAdmin', {
        method: 'PATCH',
        mode: 'cors',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
      })
      const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data?.message || 'Failed to register as admin');
      // Save the new token (contains the updated admin claim) and update the current user
      localStorage.setItem('token', data.token)
      setCurrentUser?.(data.user)
      setError(null)
      console.log('[SUCCESS: AdminRegisForm.js] User registered as admin');
       } catch (error) {
         console.error('[ERROR: Home.js] Error setting user as admin:', error.message);
      setError(`Error setting user as admin: ${error.message}`)
       } 
    },[setCurrentUser, setError])

         // Function to submit registerAdminForm
    /* call the setAdmin request if YES is selected, exit the form if NO is selected */
    const handleAdminSubmit = async (e) => {
        e.preventDefault()
        if (adminStatus === 'NO') return exitForm()
        if (adminStatus !== 'YES') return
        setSubmitting(true)
        try {
            await setAdmin?.()
        } finally {
            setSubmitting(false)
        }
    }

        // Function to exit register as admin
    /* if the user confirms, do not display the form again */
    const exitForm = () => {
        const confirmExit = window.confirm(
            'Are you sure you want to exit? This option is only available once'
        )
        if (!confirmExit) return;
        exitAdminForm?.()
    }
  return (
    <form id='adminRegisForm' method='PATCH' onSubmit={handleAdminSubmit}>
        <p id='adminFormTitle' className='visually-hidden'>FORM TO REGISTER AS ADMIN</p>
            <Stack direction="horizontal" gap={3}>
      <div className="p-2" id='adminRegisBlock1'>
        <label className='formLabel' htmlFor='adminRegis'>REGISTER AS ADMIN:</label>
            <select
            className='input'
            id='adminRegis'
            name='adminStatus'
            value={adminStatus}
            disabled={submitting}
            onChange={(e) => setAdminStatus(e.target.value)}

            >
                <option>SELECT</option>
                {ADMIN_STATUS.map((status) => (
                    <option key={status} value={status}>{status}</option>
                ))}
            </select>
        
      </div>
      <div className="p-2 ms-auto">
        <Button
        variant='light'
        type='submit'
        id='adminRegisBtn'
        disable={!adminStatus || submitting}
         // ARIA ATTRIBUTES:
            role='button'
            aria-label={submitting ? 'REGISTERING...' : 'REGISTER AS ADMIN'}
            aria-busy={submitting}
            aria-disabled={!adminStatus || submitting}>
                {submitting ? 'REGISTERING...' : 'REGISTER AS ADMIN'}<ShieldUser aria-hidden='true' focusable='false'/>
            </Button>
      </div>
      <div className="vr" />
      <div className="p-2">
        <Button
        variant='danger'
        id='exitAdminBtn'
        onClick={exitForm}
        type='button'
         disabled={submitting}
        //ARIA ATTRIBUTES:
        aria-label='Exit admin registration form'
        aria-disabled={submitting}
        >
            EXIT<X aria-hidden='true' focusable='false'/>
        </Button>
      </div>
    </Stack>
      <div id='adminMessageDiv'>
            <Stack gap={2} className="col-md-5 mx-auto" id='adminMsgStack'>
                <p className='infoText' id='adminMsg'>THIS OPTION IS ONLY AVAILABLE ONCE</p>
                <p className='infoText'>Admin users must be 21 years or older</p>
            </Stack>
          </div>
        
    </form>
  )
}
