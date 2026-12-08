// exportRoutes.js
/*mounted at /export by app.js
GET - '/' - Allow Admin users Download alerts as a .csv or .xlsx file
*/
// IMPORT REQUIRED MODULES AND PACKAGES
const express = require('express');
const XLSX = require('xlsx');// Builds the .xlsx workbook
const { stringify } = require('csv-stringify/sync');// Builds the .csv text
const Alerts = require('../models/alertSchema')


const router = express.Router()

module.exports = router