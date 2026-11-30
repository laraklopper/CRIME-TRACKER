const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    username: {},
    fullName: {
        firstName: {},
        lastName: {},
    },
    //==========NESTED CONTACT DETAILS OBJECT=================
    contactDetails: {
        email: {},
        contactNumber: {},
    },
      /*Field for Date of Birth
     minimum age 16 years*/
    dateOfBirth:{},
    //===============NESTED ADDRESS OBJECT==============
     address:{
         line1:{},
         line2:{},
         city:{},
         province:{},
     },
     residentStatus: {
        type: String
     },
     reputation: {},
     /*Required field to allow all users
    to see fullName, and contact details */
    dataConsent: {
        type: Boolean,
        required: [true,'Consent for to allow users to see your contact details and fullName is required']
    },
    // optional data consent
    /*OptionL consent to allow users to see address data */
    optionalDataConsent:{
        type: Boolean,
        default: false,
    },
     /*Field for user password
     *required for login
     Plaintext password used during development
     hash password using custom middleware function used 
     in Routes files.*/
    password: {},
    // Optional admin field
    admin:{// admin field to indicate if the user has administrative privileges
        type:Boolean,
        default: false,
    },
}, {
    timestamps: true,
    toJSON: {virtuals: true},
    toObject: {virtuals: true}
})

//===============VIRTUALS==========================
// Virtual field to return full name as a single string
userSchema.virtual('fullNameString').get(function () {
    const { firstName, lastName } = this.fullName;
    return `${firstName} ${lastName}`.trim();
});

// Virtual to generate a contact details string
userSchema.virtual('contactDetailsString').get(function () {
    const { email = '', contactNumber = '' } = this.contactDetails;
    return `Email: ${email}, Phone: ${contactNumber}`;
});

// Virtual to generate address

module.exports = mongoose.model('User', userSchema)