import React from 'react'
import { Navigate } from 'react-router-dom'

export default function ProtectedAdminRoute({
    currentUser,
    children
}) {
  if(!currentUser || !currentUser.admin){
        return <Navigate to='/'/>
    }

    // If the user exists and is an admin,
    // render the protected content (child component).
    return children
}
