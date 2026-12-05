const mongoose = require('mongoose');
const { emailRegex, phoneRegex, PROVINCES, USER_MIN_AGE, ADMIN_MIN_AGE, ADMIN_MIN_ACCOUNT_AGE_MS } = require('../util/userUtil');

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
            minlength: [2, 'First name must be at least 2 characters long'],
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
                return age >= USER_MIN_AGE;
            },
            message: `User must be at least ${USER_MIN_AGE} years old`,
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
    /*Field for user reputation (never below 0).
    Updated by changeReputation in routes/alertRoutes.js*/
     reputation: {
        type:Number,
        default: 0,
        min: 0,
     },
    /*Field for how many of the user's alerts were rejected (deleted while
    still pending) by admin users. Increased by DELETE /alerts/delete/:id*/
    rejectedAlerts: {
        type: Number,
        default: 0,
        min: 0,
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
    /*Admin requirements (see isAdminEligible):
    - user must be registered for ADMIN_MIN_ACCOUNT_AGE_MS (3 months, 1 day during development)
    - user must be the property OWNER
    - user must be ADMIN_MIN_AGE (21) or older
    - user must not be banned*/
    admin:{// admin field to indicate if the user has administrative privileges
        type:Boolean,
        default: false,
    },
    // Date the user became an admin
    adminSince: {
        type: Date,
    },
    /*The admin registration option is only offered once. Set to true when the
    user accepts, declines or gives up admin status, so it is never offered again*/
    adminOfferUsed: {
        type: Boolean,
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
        until: { type: Date }, // optional: ban is auto-lifted after this date (empty = permanent)
    },
}, {
    timestamps: true,
})

//===============HELPERS==========================
// Helper function to calculate age in full years from a Date
const calculateAge = (dob) => {
    if (!(dob instanceof Date) || Number.isNaN(dob.getTime())) return null;
    const today = new Date();
    let age = today.getFullYear() - dob.getFullYear();
    const m = today.getMonth() - dob.getMonth();
    // Subtract a year if the birthday has not happened yet this year
    if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) {
        age--;
    }
    return age;
};

//===============VIRTUALS==========================
/*All virtuals use optional chaining so they don't crash when a
query projection excludes the nested object (e.g. .select('username'))*/

// Virtual field to return full name as a single string
userSchema.virtual('fullNameString').get(function () {
    const { firstName = '', lastName = '' } = this.fullName || {};
    return `${firstName} ${lastName}`.trim();
});

// Virtual to generate a contact details string
userSchema.virtual('contactDetailsString').get(function () {
    const { email = '', contactNumber = '' } = this.contactDetails || {};
    return `Email: ${email}, Phone: ${contactNumber}`;
});

// Virtual to generate a single-line address string (skips empty parts such as line2)
userSchema.virtual('addressString').get(function () {
    const { streetAddress, line2, city, province } = this.address || {};
    return [streetAddress, line2, city, province].filter(Boolean).join(', ');
});

// Virtual to return the user's current age in full years
userSchema.virtual('age').get(function () {
    return calculateAge(this.dateOfBirth);
});

/*Virtual to check if a ban is currently in effect.
A ban with an 'until' date in the past is treated as lifted*/
userSchema.virtual('isCurrentlyBanned').get(function () {
    if (!this.ban?.isBanned) return false;
    if (!this.ban.until) return true;// No end date: permanent ban
    return this.ban.until > new Date();
});

/*Virtual to check if the user meets the admin requirements:
- not already banned
- property OWNER
- ADMIN_MIN_AGE or older
- registered for at least ADMIN_MIN_ACCOUNT_AGE_MS*/
userSchema.virtual('isAdminEligible').get(function () {
    return this.adminIneligibleReason() === null;
});

/*Virtual used by the client to decide whether to show AdminRegisForm:
the user meets the requirements, is not an admin and has not used the one-time offer*/
userSchema.virtual('adminOfferAvailable').get(function () {
    return !this.admin && !this.adminOfferUsed && this.isAdminEligible;
});

/*Virtual to return only the details this user has consented
to share with other (non-admin) users*/
userSchema.virtual('publicProfile').get(function () {
    const consent = this.consentToShare || {};
    return {
        _id: this._id,
        username: this.username,
        reputation: this.reputation,
        ...(consent.fullName && { fullName: this.fullNameString }),
        ...(consent.contactDetails && { contactDetails: this.contactDetails }),
        ...(consent.address && { address: this.addressString }),
        ...(consent.residentialStatus && { residentialStatus: this.residentialStatus }),
    };
});

//===============METHODS==========================
/*Instance method returning the first admin requirement the user does not meet,
or null if the user meets them all. Used by isAdminEligible and PATCH /auth/setAdmin*/
userSchema.methods.adminIneligibleReason = function () {
    if (this.isCurrentlyBanned) return 'Banned users cannot register as admin';
    if (this.residentialStatus !== 'OWNER') return 'Only property owners can register as admin';
    const age = calculateAge(this.dateOfBirth);
    if (age === null || age < ADMIN_MIN_AGE) return `Admin users must be ${ADMIN_MIN_AGE} years or older`;
    const accountAgeMs = this.createdAt ? Date.now() - this.createdAt.getTime() : 0;
    if (accountAgeMs < ADMIN_MIN_ACCOUNT_AGE_MS) return 'Your account is not old enough to register as admin yet';
    return null;
};

// Instance method to lift a ban that has passed its 'until' date. Returns true if a ban was lifted
userSchema.methods.liftExpiredBan = async function () {
    if (this.ban?.isBanned && this.ban.until && this.ban.until <= new Date()) {
        this.ban = { isBanned: false };
        await this.save();
        return true;
    }
    return false;
};

//===============JSON OUTPUT==========================
/*Never send the password (or __v) to the client, even if it was
explicitly selected with .select('+password')*/
const hideSensitive = (doc, ret) => {
    delete ret.password;
    delete ret.__v;
    return ret;
};
userSchema.set('toJSON', { virtuals: true, transform: hideSensitive });
userSchema.set('toObject', { virtuals: true, transform: hideSensitive });

module.exports = mongoose.model('User', userSchema)