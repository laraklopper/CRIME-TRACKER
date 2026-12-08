// FilterAlerts.js
// IMPORT REQUIRED MODULES AND PACKAGES
import React, { useEffect, useState } from 'react'
// IMPORT CSS STYLESHEETS
import '../css/componentCSS/FilterForm.css'
import '../css/componentCSS/FormSetup.css'
// IMPORT BOOTSTRAP COMPONENTS
import Stack from 'react-bootstrap/Stack';
import Button from 'react-bootstrap/Button';
// IMPORT ICONS FROM LUCIDE-REACT
import { SearchAlert, Trash } from 'lucide-react';
// IMPORT UTILITY FUNCTIONS
import { SEVERITIES, EMPTY_ALERT_FILTERS, alertRequest } from '../util/alertUtil';

/*Filter form for the alerts table in AlertVerification.js.
- filters: the filters currently applied to the list ({ category, severity }, '' = all)
- onApply: (filters) => void, called on APPLY FILTERS / CLEAR (useAlertList.js applyFilters)*/
export default function FilterAlerts({ filters = EMPTY_ALERT_FILTERS, onApply, disabled = false }) {
  const [formData, setFormData] = useState(filters)// Values in the form (only sent on submit)
  const [categories, setCategories] = useState([])
  const [loadingCategories, setLoadingCategories] = useState(true)

  // Keep the form in sync if the applied filters change from outside
  useEffect(() => { setFormData(filters) }, [filters])

  // Load the active categories for the CATEGORY select (GET /alerts/categories)
  useEffect(() => {
    const controller = new AbortController()
    alertRequest('/alerts/categories', { signal: controller.signal })
      .then((data) => setCategories(data.categories || []))
      .catch((error) => {
        if (error.name !== 'AbortError') console.error('[ERROR: FilterAlerts.js, categories]', error.message)
      })
      .finally(() => { if (!controller.signal.aborted) setLoadingCategories(false) })
    return () => controller.abort()
  }, [])

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    onApply?.(formData)
  }

  const handleClear = () => {
    setFormData(EMPTY_ALERT_FILTERS)
    onApply?.(EMPTY_ALERT_FILTERS)
  }

  const hasChanges = formData.category !== filters.category || formData.severity !== filters.severity
  const isFiltered = Boolean(filters.category || filters.severity)
//=============JSX RENDERING===========
  return (
    <form id='filterForm' method='GET' aria-busy={disabled} aria-labelledby='formTitle' onSubmit={handleSubmit}>
    <p className='visually-hidden' id='formTitle'>Filter Alerts</p>
        {/* ====FILTER FORM INPUT====== */}
        <div id='filterFormInput'>
        {/* STACK 1 */}
              <Stack direction="horizontal" gap={3}>
      <div className="p-2">
        <span className='formLabel' aria-hidden='true'>FILTER BY:</span>
      </div>
      <div className="p-2 ms-auto" id='filterCategoryBlock'>
      <label className='formLabel visually-hidden' htmlFor='filterCategory'>CATEGORY:</label>
        <select
        className='input'
        id='filterCategory'
        name='category'
        value={formData.category}
        onChange={handleChange}
        disabled={disabled || loadingCategories}
        >
            <option value=''>{loadingCategories ? 'LOADING...' : 'ALL CATEGORIES'}</option>
            {categories.map((category) => (
                <option key={category._id} value={category._id}>{category.name}</option>
            ))}
        </select>
      </div>
      <div className="p-2" id='filterSeverityBlock'>
         <label className='formLabel visually-hidden' htmlFor='filterSeverity'>SEVERITY:</label>
        <select
        className='input'
        id='filterSeverity'
        name='severity'
        value={formData.severity}
        onChange={handleChange}
        disabled={disabled}
        >
            <option value=''>ALL SEVERITIES</option>
            {SEVERITIES.map((severity) => (
                <option key={severity} value={severity}>{severity.toUpperCase()}</option>
            ))}
        </select>
      </div>
    </Stack>
              <Stack direction="horizontal" gap={3}>
      <div className="p-2"></div>
      <div className="p-2 ms-auto">
        <Button
        variant='danger'
        id='clearFormBtn'
        type='button'
        onClick={handleClear}
        // ARIA ATTRIBUTES:
        aria-label='Clear form Button'
        disabled={disabled || (!isFiltered && !formData.category && !formData.severity)}
        >
          <Trash aria-hidden='true' focusable='false' size={20}/> CLEAR
        </Button>
      </div>
      <div className="vr" />
      <div className="p-2">
        <Button
        variant='light'
        id='submitFilterBtn'
        type='submit'
        disabled={disabled || !hasChanges}
        // ARIA ATTRIBUTES:
        role='button'
        aria-label='Submit Alert Filter Button'
        aria-disabled={disabled || !hasChanges}
        >
          <SearchAlert aria-hidden='true' focusable='false' size={20}/> APPLY FILTERS
        </Button>
      </div>
    </Stack>
        </div>
    </form>
  )
}
