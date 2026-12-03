/*alertRoutes.js
- GET : alert/fetchAlerts - fetch all alerts
- GET : alert/getAlert/:id - fetch a single alert
- GET : alert/fetchVerified - fetch all verified alerts
- GET : alert/fetchVerified/:id - fetch a Single vefied alert 
- POST : alert/report - add a new alert/report an alert
- PATCH : alert/verify - admin verification to verify and alert
- DELETE : alert/delete:id - delete an alert 
*/
const express = require('express');
const Alert = require('../models/alertSchema')
const router = express.Router()


router.post('/report',  async (req, res) => {
    try {
        
    } catch (error) {
        
    }
})

module.exports = router()