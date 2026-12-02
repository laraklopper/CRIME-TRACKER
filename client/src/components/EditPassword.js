import React, { useCallback, useState } from 'react'
import '../css/componentCSS/EditUser.css'
import '../css/componentCSS/FormSetup.css'
import Button from 'react-bootstrap/Button';
import Stack from 'react-bootstrap/Stack';
import { Asterisk, Eye, EyeOff, RotateCcw } from 'lucide-react';

export default function EditPassword(
    {
        setError
    }
) {
    const [currentPassword, setCurrentPassword] = useState('')
    const [newPassword, setNewPassword] = useState('')
    // Controls whether the current password is displayed as plain text (true) or hidden behind dots/asterisks (false)
    const [showCurrentPswd, setShowCurrentPswd] = useState(false)
    // Controls whether the new password is displayed as plain text (true) or hidden behind dots/asterisks (false)
    const [showNewPswd, setShowNewPswd] = useState(false)
    const [passwordMsg, setPasswordMsg] = useState(false)// Controls the visibility of the password guidance message
    const [loading, setLoading] = useState(false)

    const isStrongPassword =useCallback((pwd)=> {
        return /^(?=.*[!@#$%^&*(),.?":{}|<>])[A-Za-z\d!@#$%^&*(),.?":{}|<>]{8,}$/ //Regex pattern to check for at least 8 characters and one special character
            .test(
                String(pwd || '')// Ensure pwd is a string before testing
            );
    },[])
    const resetForm = useCallback(() => {
        const confirmReset = window.confirm(
            "Are you sure you want to clear the form"
        )
        if(!confirmReset) return;
        setCurrentPassword('')
        setNewPassword('')
        setError?.(null)
    },[setError])

    const editPassword = useCallback(async () => {
        setLoading(true)
        setError?.(null)
        try {
            if (!currentPassword || !newPassword) {
                const msg = 'Both current and new passwords are required.';
                setError?.(msg);
                alert(msg);// Alert the user of the error
                return;// Exit the function early
            }
            // Conditional rendering to check if new password is different from current password
            if (newPassword === currentPassword) {
                const msg = 'New password must be different from the current password.';// Error message
                setError?.(msg);// Set the error state to display the error in the UI
                alert(msg);// Alert user of error
                return;// Exit the function early
            }
            // Conditional rendering to check password strength
            if (!isStrongPassword(newPassword)) {
                const msg = 
                    'New password must be at least 8 characters long and include at least one special character.';
                setError?.(msg);
                alert(msg);
                return;
            }
            const token = localStorage.getItem('token');
            //Conditional rendering to check if token exists
            if (!token) {
                const msg = 'User is not authenticated. Please log in again.';
                setError?.(msg);
                alert(msg);
                return;
            }
            // Send a PATCH request to the '/editPassword' endpoint
            const response = await fetch ('http://localhost:3001/users/editPassword',{
                method: 'PATCH',//HTTP request method
                mode: 'cors',
                headers: {
                    'Content-Type': 'application/json',// Specify the Content-Type in the request payload
                    'Authorization': `Bearer ${token}`,// Attach JWT token for authorization
                },
                body: JSON.stringify({// Convert the password data to a JSON string
                    currentPassword,
                    newPassword
                })
            })
            const data = await response.json().catch(() => ({}));// Safely parse the JSON response (avoid crash if server returns non-JSON)
            /* Conditional rendering to check if the response
               is not successful (status code is not in the range 200-299)*/
            if (!response.ok) {
                const errorMessage = data.message || 'Failed to change password.';
                setError?.(errorMessage);
                alert(errorMessage);
                return;
            }

            // Clear form fields directly — avoids the window.confirm in resetForm
            setCurrentPassword('');
            setNewPassword('');
            setError?.(null);//Clear any previous error messages
            console.log('[SUCCESS: EditPasswordForm.js] Password successfully changed');
            setLoading(false);// Set loading to false after successful response
            alert('Password changed successfully.');// Notify the user of success
        } catch (error) {
            const msg = error?.message || 'An error occurred while changing the password.';// Default error message
            setError?.(msg);
            console.error('[ERROR: EditPasswordForm.js, editPassword]', msg);// Log the error message in the console for debugging
            alert('Error changing password');// Alert user of error
        }finally{
            setError()
        }
    },[setError, isStrongPassword, newPassword, setLoading, currentPassword])

    const handleSubmit = (e) => {
        const confirmChange= window.confirm(
            "Are you sure you want to change your password"
        )
        if(!confirmChange) {
            return;
        }
        e.preventDefault()
        editPassword()
    }

    const formTitleId = 'editPasswordFormTitle';
  return (
    <form id='editPasswordForm' onSubmit={handleSubmit} aria-busy={loading}>
        <div id='formHeadingBlock'>
            <p className='visually-hidden' id={formTitleId}>Edit password form</p>
            <h3 id='formHeading'>EDIT PASSWORD</h3>
        </div>
        <div id='editPasswordInput'>
        {/* EDIT PASSWORD STACK 1 */}
            <Stack gap={3} id='editPswdStack1'>
      <div className="p-2" id='editCurrentPswdBlock1'>
        <label className='editUserLabel'>CURRENT PASSWORD:</label>
        <div className='editPswdDiv'>
        <input
            className='input'
            required
            type={showCurrentPswd ? 'text' : 'password'}
            placeholder='CURRENT PASSWORD'
            id='currentPswdInput'
            name='currentPassword'
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            onFocus={() => setPasswordMsg(true)}
            onBlur={() => setPasswordMsg(false)}
            // ARIA ATTRIBUTES:
            aria-label='Current password input'
            aria-required='true'
        />
        <Button  variant='warning'
            size='sm'  
            id='showEditPswdBtn2'
            type='button'
            disabled={loading}
            onClick={() => setShowCurrentPswd((prev) => !prev)}
            // ARIA ATTRIBUTES:
            aria-label={showCurrentPswd ? 'Hide Password': 'ShowPassword'}
            aria-pressed={showCurrentPswd}
            aria-expanded={showCurrentPswd}
            aria-controls='currentPswdInput'
            >
            {showCurrentPswd ? (
                <>
                <EyeOff size={16} fontWeight={700} aria-hidden='true' focusable='false'/>
            </>): (
                <>
                <Eye size={16} fontWeight={700} aria-hidden='true' focusable='false'/>
                </>
            )}

        </Button>
                        <small><Asterisk color='#C22419' fontWeight={700} size={12} aria-hidden='true' focusable='false' /></small>

        </div>
      </div>
      {/* error message*/}
      <div className="p-2" id='editCurrentPswdBlock2'></div>
    </Stack>
    {/* EDIT PASSWORD STACK 2 */}
    <Stack gap={3} id='editPswdStack2'>
      <div className="p-2" id='editNewPswdBlock1'>
        <label className='editUserLabel' htmlFor='newPasswordInput'>NEW PASSWORD:</label>
        <div className='editPswdDiv'>
        <input
            className='input'
            id='newPasswordInput'
            required
            placeholder='NEW PASSWORD'
            autoComplete='new-password'
            type={showNewPswd ? 'text' : 'password'}
            name='newPassword'
            value={newPassword}
            // EVENTS
            onChange={(e)=> setNewPassword}
             onFocus={() => setPasswordMsg(true)}
            onBlur={() => setPasswordMsg(false)}
            // ARIA ATTRIBUTES:
            aria-required='true'
            aria-label='New Password Input'
        />
            <Button 
            variant='warning'
            size='sm'  
            id='showEditPswdBtn2'
            type='button'
            disabled={loading}
            onClick={() => setShowNewPswd((prev) => !prev)}
            // ARIA ATTRIBUTES:
            aria-label={showNewPswd ? 'Hide New Password': 'Show New password'}
            aria-pressed={showNewPswd}
            aria-expanded={showNewPswd}
            aria-controls='newPasswordInput'
            >
            {showNewPswd ? (
                <>
                <EyeOff size={16} fontWeight={700} aria-hidden='true' focusable='false'/>
            </>): (
                <>
                <Eye size={16} fontWeight={700} aria-hidden='true' focusable='false'/>
                </>
            )}
        </Button>
                <small><Asterisk color='#C22419' fontWeight={700} size={12} aria-hidden='true' focusable='false' /></small>
        </div>
      </div>
      {/* Error message */}
      <div className="p-2" id='editNewPswdBlock2'></div>
      {passwordMsg && (
        <div className="p-2" aria-live='polite'>
            <h6 className='msgText' aria-label='Password Message Text'>
                We will never share <br/>your password
             </h6>
        </div>
      )}
    </Stack>
    </div>
    <Stack gap={3} id='editPswdStack3'>
    <div className="p-2" id='editPswdBtnBlock1'>
        <Button
        variant='warning'
        id='editPswdBtn'
        type='submit'
        disabled={loading}
        aria-label={loading ? 'Saving…' : 'EDIT PASSWORD'}
        aria-disabled={loading}
        role='button'
        >
            {loading ? 'Saving…' : 'EDIT PASSWORD'}
        </Button>
    </div>
      <div className="p-2" id='editPswdBtnBlock2'>
        <Button
         variant="danger"
        id='clearFormBtn'
        type='button'
        onClick={resetForm}
        disabled={loading}
        // ARIA ATTRIBUTES:
        aria-label='Clear edit password form button'
        aria-disabled={loading}
        >
        <RotateCcw aria-hidden='true' focusable='false'/>CLEAR FORM
        </Button>
      </div>
    </Stack>
    </form>
  )
}
