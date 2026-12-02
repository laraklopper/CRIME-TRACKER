import React, { useState } from 'react'

export default function EditPassword() {
    const [currentPassword, setCurrentPassword] = useState('')
    const [newPassword, setNewPassword] = useState('')
    // Controls whether the current password is displayed as plain text (true) or hidden behind dots/asterisks (false)
    const [showCurrentPswd, setShowCurrentPswd] = useState(false)
    // Controls whether the new password is displayed as plain text (true) or hidden behind dots/asterisks (false)
    const [showNewPswd, setShowNewPswd] = useState(false)
    const [passwordMsg, setPasswordMsg] = useState(false)// Controls the visibility of the password guidance message
    const [loading, setLoading] = useState(false)
    
  return (
    <div>EditPassword</div>
  )
}
