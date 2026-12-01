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
                validator: (v) => emailRegex.test(v),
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
                validator: (v) => phoneRegex.test(v),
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
        default: 'RESIDENT',//default to resident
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
    to see either fullName or contactNumber, address or all three. This is to protect user privacy
     and allow users to control what information they share with all other users. */
    consentToShare: {
        fullName: {
            type: Boolean,
            default: false,
        },
        contactDetails: {
            type: Boolean,
            default: false,
        },
        address: {
            type: Boolean,
            default: false,
        },
        residentialStatus: {
            type: Boolean,
            default: false,
        },
    },
    /*users must give admin users consent to see fullName, 
    contactDetails, address and residentialStatus*/
    adminDataConsent: {
        type: Boolean,
        required: [true, 'Consent for admin users to see your details is required'],
        validate: {
            validator: (v) => v === true,
            message: 'You must consent to admin users seeing your details to register'
        }
    },
    // =========NESTED BAN OBJECt==============
    ban: {// optional: temporary ban, auto-lifted after this date
        isBanned: { 
            type: Boolean, 
            default: false
         },// true if the user is currently banned
        reason: { //reason given for ban
            type: String, 
            maxlength: 300,
            // Only required when the user is actually banned
            required: [function () { return this.ban?.isBanned === true; }, 'reason for ban is required']
         }, // shown to admin and banned user
        bannedBy: { 
            type: mongoose.SchemaTypes.ObjectId, 
            ref: 'User' 
        }, // which admin
        bannedAt:{ type: Date }, // when the ban was applied
  until: { 
    type: Date,
 } 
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