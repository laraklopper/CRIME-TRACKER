import React, { useCallback, useState } from 'react'
import '../css/componentCSS/EditUser.css'
import '../css/componentCSS/FormSetup.css'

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

    const resetForm = useCallback(() => {
        const confirmReset = window.confirm(
            "Are you sure you want to clear the form"
        )
        if(!confirmReset) return;
        setCurrentPassword('')
        setNewPassword('')
        setError?.(null)
    },[setError])
  return (
    <div>EditPassword</div>
  )
}
