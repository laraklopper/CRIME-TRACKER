require('dotenv').config()


const path = require('path');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const connectDB = require('./config/connect');
const mongoose = require('mongoose');
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes')
const alertRoutes = require('./routes/alertRoutes')
const zoneRoutes = require('./routes/zoneRoutes')
const app = express()
const port = process.env.PORT || 3001;

if (!port) {
    console.error('[ERROR app.js] : Port enviromental variable missing');
    process.exit(1)
}

app.use(express.json())
app.use(express.urlencoded({extended: true}))
app.use(cors())
app.use(helmet())
// Serve uploaded alert photos. helmet blocks cross-origin images by default,
// so allow the React client (different port) to display them
app.use('/uploads', express.static(path.join(__dirname, 'uploads'), {
    setHeaders: (res) => res.set('Cross-Origin-Resource-Policy', 'cross-origin'),
}))

//=============ROUTES================
app.use('/auth', authRoutes)
app.use('/users', userRoutes)
app.use('/alerts', alertRoutes)
app.use('/zones', zoneRoutes)

mongoose.set('strictPopulate', false)
//=============START THE SERVER=============
// Connect to MongoDB first; only start listening once the DB is available.
// This avoids “server started but DB is down” race conditions.
connectDB().then(() => {
    alertRoutes.startAutoDelete()// AUTOMATIC ALERT REMOVAL (see docs/API_ENDPOINT_PLAN.md)
    app.listen(port, () => {
        console.info(`[INFO:app.js] server is running on ${port}`)
    })
}).catch((error) => {
     console.error('[ERROR: app.js]: Database connection failed');
    process.exit();//Exit if connection failed
})
