// middleware.js
/* Load environment variables from a .env 
file using the dotenv package*/
require('dotenv').config();
// Import Required modules and packages
const jwt = require('jsonwebtoken');// Import the JSON Web Token (JWT) library
const rateLimit = require('express-rate-limit');// Import the express-rate-limit package for rate limiting
const bcrypt = require('bcrypt');// Import the bcrypt library for password hashing
// Extract environmental variables (with safe fallbacks for local dev)
const rawSecretKey = process.env.JWT_SECRET_KEY;// JWT secret key
const rawExpiration = process.env.JWT_EXPIRATION;// JWT expiration time
const rawAlgorithm = process.env.JWT_ALGORITHM;// JWT algorithm

const secretKey = rawSecretKey || 'secretKey';// Fallback secret key
const expirationTime = rawExpiration || '12h';// Fallback expiration time
const jwtAlgorithm = rawAlgorithm || 'HS256';// Fallback JWT algorithm

const { USER_MIN_AGE } = require('../util/userUtil');// Import the minimum age requirement for user registration
// Industry standard, balances security and performance
const SALT_ROUNDS = 10; // Number of hashing rounds 
//=====CHECK IF ALL THE ENVIRONMENTAL VARIABLES A PRESENT=========
// Conditional rendering to check if the environmental variables are missing
if (!secretKey) {
    console.warn("[WARNING: userRoute.js]: JWT_SECRET_KEY not set. Using fallback key.");// Log a warning message in the console for debugging purposes
}
// Conditional rendering to check if the environmental variables are missing
else if (!expirationTime) {
    console.warn('[WARNING: userRoute.js] Missing exiration time, using fallback time')// Log a warning message in the console for debugging purposes
}
// Conditional rendering to check if the environmental variables are missing
else if (!jwtAlgorithm) {
    console.warn('[WARNING: userRoute.js] Missing jwt algorithm, using fallback algorithm.'); // Log a warning message in the console for debugging purposes
}

/*=============================
JWT VERIFICATION MIDDLEWARE
 ====================================*/ 
//Middleware function to check and verify a JWT token from the 'token' header
const checkJwtToken = (req, res, next) => {
    console.log('[DEBUG: middleware.js] [checkJwtToken] Middleware triggered');// Log a message in the console for debugging purposes
    try {
        let authHeader = req.headers.authorization || '';// Retrieve the authorization header from the request

        /*Conditional rendering to check if the header exists 
        and follows "Bearer <token>" format*/
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            console.warn('[WARN: middleware.js ,checkJwtToken] Authorization header missing or malformed');// Log a warning message in the console for debugging purposes
            return res.status(401).json(// Respond with a 401 (Unauthorised) status code and an error message
                { 
                    success: false,
                    message: 'Access denied. No token provided.' 
                });
        }

        const token = authHeader.split(' ')[1];// Extract the actual token part after "Bearer "

        //Conditional rendering to check if the token is present
        if (!token) {// Extra safety check: ensure token string is not empty
            console.warn('[WARN: middleware.js, checkJwtToken] Token is empty after split');// Log a warning message in the console for debugging purposes
            return res.status(401).json({// Respond with a 401 (Unauthorised) status code and an error message
                success: false,//Success status
                message: 'Access denied. No token provided.'//JSON message
            });
        }

        const decoded = jwt.verify(token, secretKey)// Verify and decode the JWT using the secret key
        req.user = decoded;// Attach decoded user information to the request object
        // This allows routes to access req.user.userId, req.user.isAdmin, etc.

        console.log('[SUCCESS: middleware.js, checkJwtToken ]: Token provided');//Log a message in the console for debugging purposes
        next()// Call the next middleware or route handler


    } catch (error) {
        console.error('[ERROR: middleware.js] No token attatched to the request', error.message);//Log an error message in the console for debugging purposes
       
        // Provide specific error messages based on JWT error type
        if (error.name === 'TokenExpiredError') {
            console.error('[ERROR: middleware.js, checkJwtToken]: Token expired');
            return res.status(401).json({ // Respond with a 401 (Unauthorized) status code with an error message 
                success: false, //Success status
                message: 'Token has expired. Please login again.'//JSON message
            });
        } else if (error.name === 'JsonWebTokenError') {
            console.error('[ERROR: middleware.js, checkJwtToken]: Invalid token');// Log an error message in the console for debugging purposes
            return res.status(401).json({ // Respond with a 401 (Unauthorized) status code with an error message 
                success: false, //Success Status
                message: 'Invalid token. Please login again.'//JSON message
            });
        }
        return res.status(401).json({// Respond with a 401 (Unauthorized) status code with an error message 
            success: false, //Success status
            message: 'Invalid or expired token.'//JSON message
        });
    }
}

/*Middleware to only allow admin users. Runs after checkJwtToken.
The admin flag is checked in the database so a removed admin (old token) is blocked.
Used by alertRoutes.js and userRoutes.js*/
const requireAdmin = async (req, res, next) => {
    try {
        const User = require('../models/userSchema');// Required here to keep middleware.js free of model imports at load time
        const user = await User.findById(req.user?.userId).select('admin ban');
        if (!user || user.admin !== true || user.isCurrentlyBanned) {
            console.warn(`[WARN: middleware.js, requireAdmin] Non-admin access blocked for user ${req.user?.userId}`);
            return res.status(403).json({ success: false, message: 'Admin access required.' });
        }
        req.user.isAdmin = true;
        next();
    } catch (error) {
        console.error('[ERROR: middleware.js, requireAdmin]', error.message);
        return res.status(500).json({ success: false, message: 'Error checking admin access.' });
    }
};

/*Helper function to create a signed JWT for a logged-in user.
The payload is what checkJwtToken attaches to req.user*/
const generateToken = (user) => jwt.sign(
    {
        userId: user._id.toString(),
        username: user.username,
        isAdmin: user.admin === true,
    },
    secretKey,
    { expiresIn: expirationTime, algorithm: jwtAlgorithm }
);

/*================================
REQUEST LIMIT MIDDLEWARE
===============================*/
/**Middleware General API rate limiterapplied to sensitive endpoints to limit 
  to 100 requests per 15 minutes per IP*/
const generalRateLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // Define the time window for rate limiting (15 minutes)
    max: 100, // Limit each IP to 100 requests per windowMs
    message: 'Too many requests from this IP, please try again later',// Default message returned when the rate limit is exceeded
    standardHeaders: true,// Include standard RateLimit headers in the response
    legacyHeaders: false,// Disable the legacy X-RateLimit-* headers
    // Custom function that runs when the rate limit is exceeded
    handler: (req, res) => {
        console.warn(`[WARN: middleware.js, generalRateLimiter] Rate limit exceeded for IP: ${req.ip}`);// Log a warning message in the console for debugging purposes
        res.status(429).json({//Respond with a 429 (To many requests) status code and an error message
            success: false,// Indicate the request was unsuccessful
            message: 'Too many requests, please slow down',// User-friendly error message
            /*Calculate approximately how many minutes remain until
            the client can make requests again*/
            retryAfter: Math.ceil(
                (req.rateLimit.resetTime - Date.now()) / 1000 / 60
            ) + ' minutes'// minutes until reset
        });
    },
});

/*Rate limiter Middleware to limit login 
requests to 5 attempts per 15 minutes per IP*/
const loginRateLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // Define the time window for rate limiting (15 minutes)
    max: 5,// Allow a maximum of 5 failed login attempts from the same IP
    // Default message returned when the rate limit is exceeded
    message: 'Too many login attempts from this IP, please try again after 15 minutes',
     standardHeaders: true, // Include the standard RateLimit HTTP headers
    legacyHeaders: false, // Disable the legacy X-RateLimit-* headers
    // Only count failed attempts (4xx, 5xx status codes)(status >= 400)
    skipSuccessfulRequests: true, // Successful logins do not count towards the rate limit
    handler: (req, res) => {// Custom handler executed when the login limit is exceeded
        console.warn(// Log a warning in the console showing which IP exceeded the limit
            `[WARN: middleware.js, loginRateLimiter] Rate limit exceeded for IP: ${req.ip}`
        );
        console.error(// Log an error message in console for debugging purposes
            '[ERROR: middleware.js, loginRateLimiter]:Too many login attempts from this IP, please try again after 15 minutes'
        );
        res.status(429).json({//Respond with a 429 (To many requests) status code and an error message
            success: false,
            message: 'Too many login attempts from this IP, please try again after 15 minutes',
            retryAfter: Math.ceil((req.rateLimit.resetTime - Date.now()) / 1000 / 60) + ' minutes'// minutes until reset
        });
    }
})

/**Rate limiter middleware to limit registration attempts to 3 per hour per IP to
 help prevent spam account creation*/
const registrationRateLimiter = rateLimit({
    windowMs: 60 * 60 * 1000, // Define the time window for rate limiting (1 hour)
    max: 3, // Limit each IP to 3 registration attempts per hour
    message: 'Too many registration attempts, please try again later',// Default message returned when the rate limit is exceeded
    standardHeaders: true,// Include the standard RateLimit HTTP headers in the response
    legacyHeaders: false,// Disable the legacy X-RateLimit-* headers
    handler: (req, res) => {// Custom function that executes when the rate limit is exceeded
        console.warn(// Log a warning in the console showing which IP address exceeded the rate limit
            `[WARN: middleware.js, registrationRateLimiter] Rate limit exceeded for IP: ${req.ip}`
        );
        res.status(429).json({//Respond with a 429 (To many requests) status code and an error message
            success: false, // Indicate that the request was unsuccessful
            message: 'Too many registration attempts from this IP, please try again in an hour',// User-friendly error message
             /*Calculate approximately how many minutes remain 
             until another password reset request can be made*/ 
            retryAfter:
                Math.ceil(
                    (req.rateLimit.resetTime - Date.now()) / 1000 / 60
                ) + ' minutes'
        });
    },
});
/*Rate limiter middleware to limit password updates*/
const passwordUpdateRateLimiter = rateLimit({
    windowMs: 60 * 60 * 1000, // 1 hour
    max: 3, // Limit each IP to 3 password updates per hour
    message: 'Too many password update attempts, please try again later',//Counts all password update attempts
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req, res) => {
        console.warn(`[WARN: middleware.js, passwordUpdateRateLimiter] Rate limit exceeded for IP: ${req.ip}`);
        res.status(429).json({//Respond with a 429 (To many requests) status code and an error message
            success: false,// Indicate that the request was unsuccessful
            message: 'Too many password update attempts, please try again in an hour',// User-friendly error message
            retryAfter: Math.ceil(// Calculate how many minutes remain before another login attempt is allowed
                (req.rateLimit.resetTime - Date.now()) / 1000 / 60
            ) + ' minutes'// minutes until reset
        });
    },
});

/*===============================
PASSWORD VALIDATION MIDDLEWARE
=========================*/
/*Middleware to hash password before registration or password changes
 * Expects req.body.password to be present*/
const hashPassword = async (req, res, next) => {
    try {
        const {password, newPassword} = req.body || {};// Extract the password and newPassword from the request body
        //Conditional rendering for password hashing
        // Hash password for registration/login
        if (password && !newPassword) {
             const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS)// Generate a secure hash of the password using bcrypt
            req.body.password = hashedPassword; // Replace the plain-text password with the hashed password
            console.log('[INFO: middleware.js, hashPassword] Password hashed for registration/login'); // Log a message in the console for debugging purposes
        }
        // Conditional rendering to check if this is a password update request
        // Hash new password for password changes
        if (newPassword) {
            const hashedNewPassword = await bcrypt.hash(newPassword, SALT_ROUNDS);// Generate a secure hash of the new password
            req.body.newPassword = hashedNewPassword;// Replace the plain-text new password with its hash
            console.log('[INFO: hashPassword] New password hashed for update');// Log a message in the console for debugging purposes
        }

        next();// Call the next middleware or route handler
    } catch (error) {
        console.error('[ERROR: middleware.js, hashPassword] Error hashing password:', error.message);// Log an error message in the console for debugging purposes
        return res.status(500).json({ // Return a 500 (Internal Server Error) status code with a message
            message: 'Error processing password' //Message
        });
    }
}
/*Middleware to ensure that the password has a minimum of 
eight characters and at least one special character*/
const checkPassword = (req, res, next) => {
    console.log('[DEBUG: middleware.js checkPassword] Middleware triggered');// Log message in the console for debugging purposes

    // Support both registration (password) and password change (newPassword)
    const pwd = req.body?.password ?? req.body?.newPassword;

    //Conditional rendering to check if password input is provided
    if (typeof pwd !== 'string') {
        console.error('[ERROR: middleware.js, checkPassword]: Password is required');// Log a error message in the console for debugging purposes
        return res.status(400).json({//Return a 400 (Bad Request) status code with a error message
             message: 'Password is required.' //Error Message
            });
    }
    // Regular expression used to validate password strength
    const passwordRegex = /^(?=.*[!@#$%^&*(),.?":{}|<>])[A-Za-z\d!@#$%^&*(),.?":{}|<>]{8,}$/;

    //Conditional rendering to test the password against the regular expression
    if (!passwordRegex.test(pwd)) {
        console.error('[ERROR: middleware.js, checkPassword] Weak password');//Log an error message in the console for debugging purposes
        return res.status(400).json(// Respond with a 400 (Bad Request) status and an error message
            { message: 'Password must be at least 8 characters long and contain one special character.' }//Error message
        );
    }
    return next();// Call the next middleware or route handler
}

/*====================================
AGE VALIDATION MIDDLEWARE
========================*/
// Helper function to calculate a person's age in full years from a Date object
const calculateAge = (dob) => {
    const today = new Date();
    let age = today.getFullYear() - dob.getFullYear();
    const monthDiff = today.getMonth() - dob.getMonth();
    // Subtract a year if the birthday has not happened yet this year
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
        age--;
    }
    return age;
}

/*Middleware function to check the user's age at registration.
All users must be USER_MIN_AGE (16) or older. The admin age requirement
(ADMIN_MIN_AGE) is checked separately by PATCH /auth/setAdmin*/
const checkAge = (req, res, next) => {
    console.log('[DEBUG: middleware.js checkAge] Middleware triggered');// Log message in the console for debugging purposes
    try {
        const { dateOfBirth } = req.body || {};// Extract the date of birth from the request body
        console.log('[DEBUG: middleware.js checkAge] Received date of birth:', dateOfBirth);// Log message in the console for debugging purposes

        // Conditional rendering to check if the date of birth is provided in the request body
        if (!dateOfBirth || typeof dateOfBirth !== 'string') {
            console.error(`[ERROR: middleware.js, checkAge] Date of Birth is required`);// Log an error message in the console for debugging purposes
            return res.status(400).json({// Respond with a 400 (Bad Request) status if missing
                message: 'Date of Birth is required.'//Error Message
            });
        }


        const dob = new Date(dateOfBirth);// Convert string to JavaScript Date object
        //Conditional rendering to check if date conversion succeeded
        if (Number.isNaN(dob.getTime())) {
            console.error(`[ERROR: middleware.js, checkAge] Invalid Date of Birth format`);// Log a error message in the console for debugging purposes
            return res.status(400).json({ message: 'Invalid Date of Birth format.' });// Respond with a 400 (Bad Request) status if date of Birth is invalid
        }
        const now = new Date();
        if (dob > now) {
            console.error(`[ERROR: middleware.js, checkAge]:Date of Birth cannot be in the future.`); // Log a error message in the console for debugging purposes
            // Respond with a 400 (Bad Request) status if future date
            return res.status(400).json({
                message: 'Date of Birth cannot be in the future.'//Error message
            });
        }
        const years = calculateAge(dob);// Calculate the user's age in years

        // Block registration if user is below the minimum age
        if (years < USER_MIN_AGE) {
            console.error(// Log a error message in the console for debugging purposes
                `[ERROR: middleware.js, checkAge]: User is under the minimum age of ${USER_MIN_AGE}.`
            );
            return res.status(400).json({ // Respond with a 400 (Bad Request) status
                message: `You must be at least ${USER_MIN_AGE} years old to register.` //Error Message
            });
        }

        // If age validation passes, continue
        next();// Call the next middleware or route handler
    } catch (error) {
        console.error('[ERROR: middleware.js checkAge]', error.message);// Log a error message in the console for debugging purposes
        return res.status(500).json({ message: 'Internal Server Error' });// Return 500 (Internal Server Error) response
    }
}

//Export middleware functions for use in other parts of the application
module.exports = { checkJwtToken, requireAdmin, generateToken, hashPassword, checkPassword, checkAge, registrationRateLimiter, loginRateLimiter, generalRateLimiter, passwordUpdateRateLimiter };// Export the middleware functions for use in other parts of the application