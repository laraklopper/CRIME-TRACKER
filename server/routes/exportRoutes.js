// exportRoutes.js
/*mounted at /export by app.js
GET - '/' - Allow Admin users Download alerts as a .csv or .xlsx file
*/
// IMPORT REQUIRED MODULES AND PACKAGES
const express = require('express');
const XLSX = require('xlsx');// Builds the .xlsx workbook
const { stringify } = require('csv-stringify/sync');// Builds the .csv text
const Alerts = require('../models/alertSchema')
const {checkJwtToken} = require('./middleware')


// COLOUNMS: TITLE, CATEGORY, SEVERITY, DATE , CONFIRMATIONS

const router = express.Router()

router.get('/verifiedAlerts/csv', checkJwtToken, async (req, res) => {
    try {
        
    } catch (error) {
        
    }
})

router.get('/verifiedAlerts/elxc', checkJwtToken, async (req,res) => {
    try {
        
    } catch (error) {
        
    }
})
module.exports = router