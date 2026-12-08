// ExportAlerts.js
// IMPORT REQUIRED MODULES AND PACKAGES
import React, { useCallback, useState } from 'react'
// IMPORT CSS STYLESHEETS
import '../css/componentCSS/ExportForms.css'
import '../css/componentCSS/FormSetup.css'
// IMPORT BOOTSTRAP COMPONENTS
import Stack from 'react-bootstrap/Stack';
import Button from 'react-bootstrap/Button';
// IMPORT UTILITY FUNCTIONS
import { alertDownload, EXPORT_FORMATS, EMPTY_ALERT_FILTERS } from '../util/alertUtil';

/*Admin only form to download alerts as CSV or Excel (GET /alerts/export).
Exports the alerts that match the filters applied to the table (FilterAlerts.js), not just the current page*/
export default function ExportAlerts(
  {//PROPS PASSED FROM PARENT COMPONENT (Alerts.js)
    setError,
    filters = EMPTY_ALERT_FILTERS,// { category, severity } applied to the alerts table
    status = 'verified'// 'verified' | 'pending'
  }
) {
  const [format, setFormat] = useState('')
  const [exporting, setExporting] = useState(false)

  const isFiltered = Boolean(filters.category || filters.severity)

  // GET /alerts/export with the format, status and current filters, then save the file
  const exportAlerts = useCallback(async (e) => {
    e.preventDefault()
    if (!format) return
    setExporting(true)
    try {
      const params = new URLSearchParams({ format, status })
      if (filters.category) params.set('category', filters.category)
      if (filters.severity) params.set('severity', filters.severity)
      await alertDownload(`/alerts/export?${params}`, `${status}-alerts.${format}`)
    } catch (error) {
      setError?.(error.message)
      alert(error.message)
      console.error('[ERROR: ExportAlerts.js, exportAlerts]', error.message)
    } finally {
      setExporting(false)
    }
  }, [format, status, filters, setError])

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
