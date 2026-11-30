require('dotenv').config()


const express = require('express');
const connectDB = require('./config/connect')
const app = express()
const port = process.env.PORT || 3001;

//=============START THE SERVER=============
// Connect to MongoDB first; only start listening once the DB is available.
// This avoids “server started but DB is down” race conditions.
connectDB().then(() => {
    app.listen(port, () => {
        console.info(`[INFO:app.js] server is running on ${port}`)
    })
}).catch((error) => {
     console.error('[ERROR: app.js]: Database connection failed');
    process.exit();//Exit if connection failed
})
