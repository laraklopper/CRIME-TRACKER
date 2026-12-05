import React, { useCallback, useState } from 'react'
import '../css/componentCSS/AdminForms.css'
import Stack from 'react-bootstrap/Stack';
import Button from 'react-bootstrap/Button';
import { ADMIN_MIN_AGE, ADMIN_STATUS } from '../util/userUtil';
import { ShieldUser, X } from 'lucide-react';
/* One-time form offering admin status. Only rendered by Home.js when the server
reports currentUser.adminOfferAvailable. Accepting calls PATCH /auth/setAdmin,
declining calls PATCH /auth/declineAdmin; either way the offer is used up on the server */
export default function AdminRegisForm({
    setError,
    setCurrentUser,
}) {
    const [adminStatus, setAdminStatus] = useState('')
    const [submitting, setSubmitting] = useState(false)

    /* Send a PATCH request to an /auth admin endpoint. The server returns
    a fresh token (with the updated admin claim) and the updated user */
    const sendAdminRequest = useCallback(async (endpoint, fallbackError) => {
        const token = localStorage.getItem('token');//Retrieve token from localStorage
        if (!token) throw new Error('You are not logged in');
        const response = await fetch(`http://localhost:3001/auth/${endpoint}`, {
            method: 'PATCH',
            mode: 'cors',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
        })
        const data = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(data?.message || fallbackError);
        // Save the new token and update the current user (this hides the form)
        localStorage.setItem('token', data.token)
        setCurrentUser?.(data.user)
        setError(null)
        return data
    }, [setCurrentUser, setError])

    // Run an admin request while showing the submitting state
    const runRequest = async (endpoint, fallbackError) => {
        setSubmitting(true)
        try {
            await sendAdminRequest(endpoint, fallbackError)
            console.log(`[SUCCESS: AdminRegisForm.js] PATCH /auth/${endpoint}`);
        } catch (error) {
            console.error(`[ERROR: AdminRegisForm.js] PATCH /auth/${endpoint}:`, error.message);
            setError(error.message)
        } finally {
            setSubmitting(false)
        }
    }

    // Function to exit register as admin
    /* if the user confirms, the offer is declined on the server and not shown again */
    const exitForm = () => {
        const confirmExit = window.confirm(
            'Are you sure you want to exit? This option is only available once'
        )
        if (!confirmExit) return;
        runRequest('declineAdmin', 'Failed to decline admin registration')
    }

    // Function to submit registerAdminForm
    /* call setAdmin if YES is selected, exit the form if NO is selected */
    const handleAdminSubmit = (e) => {
        e.preventDefault()
        if (submitting) return
        if (adminStatus === 'NO') return exitForm()
        if (adminStatus !== 'YES') return
        const confirmAdmin = window.confirm(
            'Register as admin? Admin users can see other users\' details. This option is only available once'
        )
        if (!confirmAdmin) return
        runRequest('setAdmin', 'Failed to register as admin')
    }

    const submitDisabled = !adminStatus || submitting
  return (
    <form id='adminRegisForm' onSubmit={handleAdminSubmit}>
        <p id='adminFormTitle' className='visually-hidden'>FORM TO REGISTER AS ADMIN</p>
            <Stack direction="horizontal" gap={3} id='adminRegisStack'>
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
                <option value=''>SELECT</option>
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
        disabled={submitDisabled}
         // ARIA ATTRIBUTES:
            aria-label={submitting ? 'REGISTERING...' : 'REGISTER AS ADMIN'}
            aria-busy={submitting}
            aria-disabled={submitDisabled}>
                {submitting ? 'REGISTERING...' : 'REGISTER AS ADMIN'}<ShieldUser aria-hidden='true' focusable='false' role='img'/>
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
                <p className='infoText'>Admin users must be property owners and {ADMIN_MIN_AGE} years or older</p>
            </Stack>
          </div>
    </form>
  )
}
