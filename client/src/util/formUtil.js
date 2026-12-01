export const residentStatus = ['RENTER', 'RENTAL RESIDENT', 'OWNER', 'RESIDENT']
export const PROVINCES = ['Eastern Cape', 'Free State', 'Gauteng', 'KwaZulu-Natal', 'Limpopo', 'Mpumalanga', 'Northern Cape', 'North West', 'Western Cape']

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
