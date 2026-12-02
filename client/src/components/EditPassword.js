import React, { useCallback, useState } from 'react'
import '../css/componentCSS/EditUser.css'
import '../css/componentCSS/FormSetup.css'
import Button from 'react-bootstrap/Button';
import Stack from 'react-bootstrap/Stack';
import { Asterisk, Bug, Eye, EyeOff, RotateCcw } from 'lucide-react';

// Regex pattern to check for at least 8 characters and one special character (matches checkPassword in middleware.js)
const STRONG_PASSWORD_REGEX = /^(?=.*[!@#$%^&*(),.?":{}|<>])[A-Za-z\d!@#$%^&*(),.?":{}|<>]{8,}$/;
const isStrongPassword = (pwd) => STRONG_PASSWORD_REGEX.test(String(pwd || ''));// Ensure pwd is a string before testing

const NO_ERRORS = { current: null, new: null };

export default function EditPassword(
    {
        setError,
        logout
    }
) {
    const [currentPassword, setCurrentPassword] = useState('')
    const [newPassword, setNewPassword] = useState('')
    // Controls whether the current password is displayed as plain text (true) or hidden behind dots/asterisks (false)
    const [showCurrentPswd, setShowCurrentPswd] = useState(false)
    // Controls whether the new password is displayed as plain text (true) or hidden behind dots/asterisks (false)
    const [showNewPswd, setShowNewPswd] = useState(false)
    const [passwordMsg, setPasswordMsg] = useState(false)// Controls the visibility of the password guidance message
    const [fieldErrors, setFieldErrors] = useState(NO_ERRORS)// Inline error message for each input
    const [loading, setLoading] = useState(false)

    // Clear all inputs and errors without asking (used after a successful change)
    const clearForm = useCallback(() => {
        setCurrentPassword('')
        setNewPassword('')
        setShowCurrentPswd(false)
        setShowNewPswd(false)
        setFieldErrors(NO_ERRORS)
        setError?.(null)
    }, [setError])

    // Clear button: ask the user first
    const resetForm = useCallback(() => {
        const confirmReset = window.confirm(
            "Are you sure you want to clear the form"
        )
        if(!confirmReset) return;
        clearForm()
    },[clearForm])

    /* Validate the inputs before sending the request.
    Returns an object with an error message per field (null = valid)*/
    const validate = useCallback(() => {
        const errors = { current: null, new: null };
        if (!currentPassword) {
            errors.current = 'Current password is required.';
        }
        if (!newPassword) {
            errors.new = 'New password is required.';
        } else if (newPassword === currentPassword) {
            errors.new = 'New password must be different from the current password.';
        } else if (!isStrongPassword(newPassword)) {
            errors.new = 'New password must be at least 8 characters long and include at least one special character.';
        }
        return errors;
    }, [currentPassword, newPassword])

    const editPassword = useCallback(async () => {
        setError?.(null)
        const errors = validate();
        setFieldErrors(errors);
        // Conditional rendering to stop if any field is invalid
        if (errors.current || errors.new) return;

        const token = localStorage.getItem('token');
        //Conditional rendering to check if token exists
        if (!token) {
            const msg = 'User is not authenticated. Please log in again.';
            setError?.(msg);
            alert(msg);
            return;
        }

        setLoading(true)
        try {
            // Send a PATCH request to the '/editPassword' endpoint
            const response = await fetch('http://localhost:3001/users/editPassword', {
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
                // Show a wrong current password next to the current password input
                if (response.status === 401 && errorMessage === 'Current password is incorrect.') {
                    setFieldErrors({ current: errorMessage, new: null });
                } else {
                    setError?.(errorMessage);
                    alert(errorMessage);
                }
                console.error('[ERROR: EditPassword.js, editPassword]', errorMessage);
                return;
            }

            clearForm();// Clear form fields directly — avoids the window.confirm in resetForm
            console.log('[SUCCESS: EditPassword.js] Password successfully changed');
            // Notify the user of success, then end the session so they log in again with the new password
            alert(`${data.message || 'Password changed successfully.'} Please log in with your new password.`);
            logout?.();
        } catch (error) {
            const msg = 'Unable to reach the server. Please try again.';
            setError?.(msg);
            console.error('[ERROR: EditPassword.js, editPassword]', error?.message);// Log the error message in the console for debugging
            alert(msg);// Alert user of error
        } finally {
            setLoading(false)// Always re-enable the form, whatever the outcome
        }
    },[setError, validate, clearForm, logout, currentPassword, newPassword])

    const handleSubmit = (e) => {
        e.preventDefault()// Always stop the browser's default form submit (page reload)
        if (loading) return;
        const confirmChange = window.confirm(
            "Are you sure you want to change your password"
        )
        if(!confirmChange) return;
        editPassword()
    }

    const formTitleId = 'editPasswordFormTitle';
    const currentErrorId = 'currentPswdError';
    const newErrorId = 'newPswdError';
    const passwordHelpId = 'editPswdHelp';
  return (
    <form id='editPasswordForm' onSubmit={handleSubmit} aria-busy={loading} aria-labelledby={formTitleId} noValidate>
        <div id='formHeadingBlock'>
            <p className='visually-hidden' id={formTitleId}>Edit password form</p>
            <h3 id='formHeading'>EDIT PASSWORD</h3>
        </div>
        <div id='editPasswordInput'>
        {/* EDIT PASSWORD STACK 1 */}
            <Stack gap={3} id='editPswdStack1'>
      <div className="p-2" id='editCurrentPswdBlock1'>
        <label className='editUserLabel' htmlFor='currentPswdInput'>CURRENT PASSWORD:</label>
        <div className='editPswdDiv'>
        <input
            className='input'
            required
            type={showCurrentPswd ? 'text' : 'password'}
            placeholder='CURRENT PASSWORD'
            id='currentPswdInput'
            name='currentPassword'
            autoComplete='current-password'
            value={currentPassword}
            disabled={loading}
            // EVENTS
            onChange={(e) => {
                setCurrentPassword(e.target.value)
                if (fieldErrors.current) setFieldErrors((prev) => ({ ...prev, current: null }))
            }}
            onFocus={() => setPasswordMsg(true)}
            onBlur={() => setPasswordMsg(false)}
            // ARIA ATTRIBUTES:
            aria-required='true'
            aria-invalid={fieldErrors.current ? 'true' : 'false'}
            aria-describedby={fieldErrors.current ? currentErrorId : undefined}
        />
        <Button  variant='warning'
            size='sm'
            id='showEditPswdBtn1'
            type='button'
            disabled={loading}
            onClick={() => setShowCurrentPswd((prev) => !prev)}
            // ARIA ATTRIBUTES:
            aria-label={showCurrentPswd ? 'Hide current password': 'Show current password'}
            aria-pressed={showCurrentPswd}
            aria-controls='currentPswdInput'
            >
            {showCurrentPswd ? (
                <EyeOff size={16} aria-hidden='true' focusable='false'/>
            ) : (
                <Eye size={16} aria-hidden='true' focusable='false'/>
            )}
        </Button>
        <small><Asterisk color='#C22419' size={12} aria-hidden='true' focusable='false' /></small>
        </div>
      </div>
      {/* Error message */}
      <div className="p-2" id='editCurrentPswdBlock2'>
        {fieldErrors.current && (
            <span className='errorSpan' id={currentErrorId} aria-live='assertive'>
                <Bug color='#B82C3A' aria-hidden='true' focusable='false'/>
                <p id='errorText'>{fieldErrors.current}</p>
            </span>
        )}
      </div>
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
            disabled={loading}
            // EVENTS
            onChange={(e) => {
                setNewPassword(e.target.value)
                if (fieldErrors.new) setFieldErrors((prev) => ({ ...prev, new: null }))
            }}
            onFocus={() => setPasswordMsg(true)}
            onBlur={() => setPasswordMsg(false)}
            // ARIA ATTRIBUTES:
            aria-required='true'
            aria-invalid={fieldErrors.new ? 'true' : 'false'}
            aria-describedby={[
                fieldErrors.new ? newErrorId : null,
                passwordMsg ? passwordHelpId : null,
            ].filter(Boolean).join(' ') || undefined}
        />
            <Button
            variant='warning'
            size='sm'
            id='showEditPswdBtn2'
            type='button'
            disabled={loading}
            onClick={() => setShowNewPswd((prev) => !prev)}
            // ARIA ATTRIBUTES:
            aria-label={showNewPswd ? 'Hide new password': 'Show new password'}
            aria-pressed={showNewPswd}
            aria-controls='newPasswordInput'
            >
            {showNewPswd ? (
                <EyeOff size={16} aria-hidden='true' focusable='false'/>
            ) : (
                <Eye size={16} aria-hidden='true' focusable='false'/>
            )}
        </Button>
        <small><Asterisk color='#C22419' size={12} aria-hidden='true' focusable='false' /></small>
        </div>
      </div>
      {/* Error message */}
      <div className="p-2" id='editNewPswdBlock2'>
        {fieldErrors.new && (
            <span className='errorSpan' id={newErrorId} aria-live='assertive'>
                <Bug color='#B82C3A' aria-hidden='true' focusable='false'/>
                <p id='errorText'>{fieldErrors.new}</p>
            </span>
        )}
      </div>
      {passwordMsg && (
        <div className="p-2" id={passwordHelpId} aria-live='polite'>
            <h6 className='msgText'>
                At least 8 characters and one special character.<br/>
                We will never share your password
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
        aria-disabled={loading}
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
        aria-label='Clear edit password form'
        aria-disabled={loading}
        >
        <RotateCcw aria-hidden='true' focusable='false'/>CLEAR FORM
        </Button>
      </div>
    </Stack>
    </form>
  )
}
