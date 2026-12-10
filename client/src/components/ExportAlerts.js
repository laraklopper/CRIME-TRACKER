// ExportAlerts.js
// IMPORT REQUIRED MODULES AND PACKAGES
import React, { useCallback, useState } from 'react'
// IMPORT CSS STYLESHEETS
import '../css/componentCSS/AdminForms.css'
import '../css/componentCSS/FormSetup.css'
// IMPORT BOOTSTRAP COMPONENTS
import Stack from 'react-bootstrap/Stack';
import Button from 'react-bootstrap/Button';
// IMPORT UTILITY FUNCTIONS
import { EXPORT_FORMATS, EMPTY_ALERT_FILTERS } from '../util/alertUtil';

/*Admin only form to download alerts as CSV or Excel.
The request (GET /alerts/export) is sent by the parent's onExport, which exports the alerts
that match the filters applied to the table (FilterAlerts.js), not just the current page*/
export default function ExportAlerts(
  {//PROPS PASSED FROM PARENT COMPONENT (Notifications.js)
    onExport,// async (format) => true if the file was downloaded
    filters = EMPTY_ALERT_FILTERS,// { category, severity } applied to the alerts table (for the scope text)
    status = 'verified'// 'verified' | 'pending' (for the scope text)
  }
) {
  const [format, setFormat] = useState('')
  const [exporting, setExporting] = useState(false)

  const isFiltered = Boolean(filters.category || filters.severity)

  // Hand the chosen format to the parent's export request
  const exportAlerts = useCallback(async (e) => {
    e.preventDefault()
    if (!format || !onExport) return
    setExporting(true)
    try {
      await onExport(format)
    } finally {
      setExporting(false)
    }
  }, [format, onExport])

  return (
    <form id='exportForm' onSubmit={exportAlerts} aria-labelledby='exportFormTitle' aria-busy={exporting}>
        <p className='visually-hidden' id='exportFormTitle'>Export alerts form</p>
        <div id='exportFormInput'>
             <Stack direction="horizontal" gap={3}>
      <div className="p-2">
        <label className='formLabel' htmlFor='exportFormatSelect'>CHOOSE EXPORT FORMAT:</label>
      </div>
      <div className="p-2 ms-auto">
      <select
      className='input'
      id='exportFormatSelect'
      name='format'
      value={format}
      onChange={(e) => setFormat(e.target.value)}
      disabled={exporting}
      required
      // ARIA ATTRIBUTES:
      aria-describedby='exportScopeText'
      >
        <option value=''>SELECT</option>
        {EXPORT_FORMATS.map((f) => (
          <option key={f.value} value={f.value}>{f.label}</option>
        ))}
      </select>
      </div>
      <div className="vr" />
      <div className="p-2">
        <Button
        variant='light'
        id='exportBtn'
        type='submit'
        disabled={!format || exporting}
        >{exporting ? 'EXPORTING...' : 'EXPORT'}</Button>
      </div>
    </Stack>
        {/* Tell the admin what will be exported */}
        <p id='exportScopeText' className='formLabel'>
          {isFiltered
            ? `Exports all ${status} alerts that match the applied filters.`
            : `Exports all ${status} alerts (apply filters to the table to narrow the export).`}
        </p>
        </div>
    </form>
  )
}
