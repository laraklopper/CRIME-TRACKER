import React from 'react'
import '../css/componentCSS/ReportForm.css'
import '../css/componentCSS/FormSetup.css'
import Stack from 'react-bootstrap/Stack';
import Button from 'react-bootstrap/Button';
export default function ReportForm() {
  return (
    <form id='addReportForm'>
        <div>
            <h3>REPORT ALERT</h3>
        </div>
        <div id='reportFormInput'>
            {/* GROUP 1: Title + DESCRIPTION + CATEGORY + SEVERITY */}
            <fieldset id='reportGroup1'>
                <div>
                    <Stack gap={3}>
      <div className="p-2">First item</div>
      <div className="p-2">Second item</div>
      <div className="p-2">Third item</div>
    </Stack>
    
                </div>
            </fieldset>

        </div>
    </form>
  )
}
