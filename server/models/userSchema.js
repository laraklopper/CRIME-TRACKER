const mongoose = require('mongoose');
const { emailRegex, phoneRegex, PROVINCES } = require('../util/userUtil');

const userSchema = new mongoose.Schema({
    // Field for usename
    username: {
         type: String,
        required: [true, 'Username is required'],
        unique: true,
        trim: true,
        minlength: [3, 'Username must be at least 3 characters long'],
        maxlength: [30, 'Username cannot exceed 30 characters'],
        // Regular expression to allow only letters, numbers, and underscores
        match: [/^[a-zA-Z0-9_]+$/, 'Username can only contain letters, numbers, and underscores'],
    },
    //=================NESTED FULL NAME OBJECT===================
    fullName: {
         //Field for firstName
        firstName: {
            type: String,
            required: [true, 'User First Name is required'],
            trim: true,
            minlength: [2, 'First name must be at least 3 characters long'],
            maxlength: [50, 'First name cannot exceed 50 characters'],
        },
         //Field for lastName
        lastName: {
            type: String,
            required: [true, 'Last name is required'],
            trim: true,
            minlength: [3, 'Last name must be at least 3 characters long'],
            maxlength: [50, 'Last name cannot exceed 50 characters'],
        },
    },
    //==========NESTED CONTACT DETAILS OBJECT=================
    contactDetails: {
        //Field for email
        email: {
            type: String,
            required: [true, 'Email address is required'],
            lowercase: true,
            trim: true,
            validate: {
                validator: (v) => emailRegex(v),
                message: (props) => `${props.value} is not a valid email address`,
            },
        },
        //Field for phoneNumber
        contactNumber: {
            type: String,
            required: [true, 'Phone number is required'],
            unique: true,
            trim: true,
            validate: {
                validator: (v) => phoneRegex(v),
                message: 'Invalid South African contact number (e.g., +27 82 123 4567 or 082 123 4567)' 
            }
        },
    },
      /*Field for Date of Birth
     minimum age 16 years*/
     dateOfBirth: {
        type: Date,// specify data type as date
        required: [true, 'Date of birth is required'],
        // Date of Birth validation
        validate: {
            validator: function (value) {
                if (!value || value > new Date()) return false;             
                const today = new Date();
                let age = today.getFullYear() - value.getFullYear();
                const m = today.getMonth() - value.getMonth();
                if (m < 0 || (m === 0 && today.getDate() < value.getDate())) {
                    age--;
                }
                return age >= 16;
            },
            message: 'User must be at least 16 years old',
        },
    },
   
    //===============NESTED ADDRESS OBJECT==============
    address: {
        // Field for Street address
        streetAddress :{
            type: String,
            trim: true,
            required: [true, 'Street address is required'],
            minlength: [2, 'Address line 1 must be at least 2 characters long'],
            maxlength: [100, 'Address line 1 cannot exceed 100 characters'],
        },
        //Field for Complex/building/floor/etc. (optional)
        line2:{
            type: String,
            trim: true,
            minlength: [2, 'Line 2 must be at least 2 characters long'],
            maxlength: [100, 'Line 2 cannot exceed 100 characters'],
        },
        //Field for city or town
        city:{
            type: String,
            required: [true, 'City or town name is required'],
            trim: true,
            minlength: [2, 'City or town name must be at least 2 characters long'],
            maxlength: [50, 'City or town name cannot exceed 50 characters']
        },
        //Field for province or region
        province:{
            type: String,
            required: [true, 'Province is required'],
            enum: PROVINCES,
        },
    },
     // Field for residential status
     /*STATUS
     -RENTER: a person paying rent and living on the property
     -RENTAL RESIDENT: a person living on a property being rented with the person paying rent
     - OWNER: a person who owns the property
     - Resident : a person who lives on the property with the owner e.g. the owners child
     */
    residentialStatus: {
        type: String,
        enum: ['RENTER', 'RENTAL RESIDENT', 'OWNER', 'RESIDENT'],
        required: [true, 'Residential/ownership status is required'],
        default: Resident,//default to resident
     },
    // Field for user reputation
     reputation: {
        type:Number,
        default: 0,
     },
       /*Field for user password
     *required for login
     Plaintext password used during development
     hash password using custom middleware function used 
     in Routes files.*/
    password: {
        type: String,
        required: [true, 'User password is required'],
        minlength: [8, 'Password must be at least 8 characters long'],
        maxlength: [1024, 'Password cannot exceed 1024 characters'],
        select: false,
    },
    // Optional admin field
    /*Admin requirements:
    - user must be a registered for 3 months(1 day during development)
    - user must be the owner
    - user must be 18 years or older*/
    admin:{// admin field to indicate if the user has administrative privileges
        type:Boolean,
        default: false,
    },
     /*Required field to allow all users
    to see fullName, and contact details */
    dataConsent: {
        type: Boolean,
        required: [true,'Consent for to allow users to see your contact details and fullName is required']
    },
    // optional data consent
    /*OptionL consent to allow users to see address
    and residential status data */
    optionalDataConsent:{
        type: Boolean,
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