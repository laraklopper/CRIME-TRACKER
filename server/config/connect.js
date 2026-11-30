// connect.js
require('dotenv').config();
const mongoose = require('mongoose');

const uri = process.env.DATABASE_URL;
const database = process.env.DATABASE_NAME;

mongoose.Promise = global.Promise

const connectDB = async () => {
    try {
         await mongoose.connect(uri, {
            dbName: database,
            serverSelectionTimeoutMS: 5000,
            connectTimeoutMS: 10000
        })
        console.log(`[Success: connect.js]: Successfully conected to MongoDB`);
    } catch (error) {
         console.error('[ERROR: connect.js] Error connecting to MongoDB', error);
        process.exit(1);
    }
}

// Fired if an error occurs after initial connection
mongoose.connection.on('error', (error) => {
    console.error(`[ERROR: connect.js] Error connecting to MongoDb database. Exiting now...`, error);
})
// Fired when MongoDB disconnects (network issue, restart, etc.)
mongoose.connection.on('disconnected', () => {
    console.warn(
        '[WARNING: connect.js] MongoDB disconnected! Attempting reconnection...'
    );
    
    connectDB();// Attempt to reconnect automatically
});
// Fired when MongoDB successfully reconnects
mongoose.connection.on("reconnected", () => {
    console.log("[INFO: connect.js] MongoDB Reconnected!");//Log a message in the console on reconnection
});
// Fired once when the connection is fully opened
mongoose.connection.once('open', async () => {
    console.log("[SUCCESS: connect.JS] Database connection established");//Log a message in the console if the connection is successful
});

// ================== EXPORT ==================
// Export the connection function so it can be used in app.js / server.js
module.exports = connectDB;