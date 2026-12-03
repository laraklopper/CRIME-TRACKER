export const residentStatus = ['RENTER', 'RENTAL RESIDENT', 'OWNER', 'RESIDENT']
export const PROVINCES = ['Eastern Cape', 'Free State', 'Gauteng', 'KwaZulu-Natal', 'Limpopo', 'Mpumalanga', 'Northern Cape', 'North West', 'Western Cape']
export const SEVERITIES = ['low', 'medium', 'high', 'critical']; // ordered low → high
// Empty registration form state - shape matches server/models/userSchema.js
export const initialUserData = () => ({
  username: '',
  fullName: {
    firstName: '',
    lastName: '',
  },
  dateOfBirth: '',
  contactDetails: {
    email: '',
    contactNumber: '',
  },
  address: {
    streetAddress: '',
    line2: '',
    city: '',
    province: '',
  },
  residentialStatus: '',
  password: '',
  // Optional: what ALL users may see
  consentToShare: {
    fullName: false,
    contactDetails: false,
    address: false,
  },
  // Required: admin users may see name, contact details, address and residential status
  adminDataConsent: false,
})

// Same rules as server/util/userUtil.js and server/models/userSchema.js
export const usernameRegex = /^[a-zA-Z0-9_]+$/
export const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
export const phoneRegex = /^(\+27|0)[6-8][0-9]{8}$/

/*Empty edit profile form state - shape matches PATCH /users/editProfile.
Text fields start blank (blank = keep the current value, shown as the placeholder).
Consent checkboxes start with the user's current choices*/
export const initialEditProfileData = (user) => ({
  username: '',
  fullName: {
    firstName: '',
    lastName: '',
  },
  contactDetails: {
    email: '',
    contactNumber: '',
  },
  address: {
    streetAddress: '',
    line2: '',
    city: '',
    province: '',
  },
  residentialStatus: '',
  consentToShare: {
    fullName: user?.consentToShare?.fullName === true,
    contactDetails: user?.consentToShare?.contactDetails === true,
    address: user?.consentToShare?.address === true,
    residentialStatus: user?.consentToShare?.residentialStatus === true,
  },
})

/*Build the PATCH /users/editProfile body from the form state.
Only non-blank text fields and consent choices that differ from the current user are sent*/
export const buildEditProfilePayload = (data, user) => {
  const payload = {}
  const addText = (value, key, parent) => {
    const trimmed = typeof value === 'string' ? value.trim() : ''
    if (!trimmed) return
    if (parent) {
      payload[parent] = { ...(payload[parent] || {}), [key]: trimmed }
    } else {
      payload[key] = trimmed
    }
  }
  addText(data.username, 'username')
  addText(data.fullName.firstName, 'firstName', 'fullName')
  addText(data.fullName.lastName, 'lastName', 'fullName')
  addText(data.contactDetails.email, 'email', 'contactDetails')
  addText(data.contactDetails.contactNumber, 'contactNumber', 'contactDetails')
  addText(data.address.streetAddress, 'streetAddress', 'address')
  addText(data.address.line2, 'line2', 'address')
  addText(data.address.city, 'city', 'address')
  addText(data.address.province, 'province', 'address')
  addText(data.residentialStatus, 'residentialStatus')

  Object.entries(data.consentToShare).forEach(([key, value]) => {
    if (value !== (user?.consentToShare?.[key] === true)) {
      payload.consentToShare = { ...(payload.consentToShare || {}), [key]: value }
    }
  })
  return payload
}

/*Check the fields that will be sent. Returns the first error message, or null if valid.
The server runs the same checks, this just gives faster feedback*/
export const validateEditProfilePayload = (payload) => {
  const { username, fullName = {}, contactDetails = {}, address = {} } = payload
  const lengthError = (value, label, min, max) => {
    if (value === undefined) return null
    if (value.length < min) return `${label} must be at least ${min} characters long.`
    if (value.length > max) return `${label} cannot exceed ${max} characters.`
    return null
  }
  if (username !== undefined && !usernameRegex.test(username)) {
    return 'Username can only contain letters, numbers, and underscores.'
  }
  if (contactDetails.email !== undefined && !emailRegex.test(contactDetails.email)) {
    return 'Please enter a valid email address.'
  }
  if (contactDetails.contactNumber !== undefined && !phoneRegex.test(contactDetails.contactNumber)) {
    return 'Invalid South African contact number (e.g. 0821234567 or +27821234567).'
  }
  return (
    lengthError(username, 'Username', 3, 30) ||
    lengthError(fullName.firstName, 'First name', 2, 50) ||
    lengthError(fullName.lastName, 'Last name', 3, 50) ||
    lengthError(address.streetAddress, 'Street address', 2, 100) ||
    lengthError(address.line2, 'Address line 2', 2, 100) ||
    lengthError(address.city, 'City or town', 2, 50) ||
    null
  )
}
