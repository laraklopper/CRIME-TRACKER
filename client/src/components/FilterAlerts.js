import React from 'react'
import '../css/componentCSS/FilterForm.css'
import '../css/componentCSS/FormSetup.css'
import Stack from 'react-bootstrap/Stack';
import Button from 'react-bootstrap/Button';
import { SearchAlert } from 'lucide-react';
import { SEVERITIES } from '../util/alertUtil';
export default function FilterAlerts() {
  return (
    <form id='filterForm' aria-labelledby='formTitle'>
    <p className='visually-hidden' id='formTitle'>Filter Alerts</p>
        <div id='filterFormInput'>
              <Stack direction="horizontal" gap={3}>
      <div className="p-2">
        <label className='formLabel'>FILTER BY:</label>
      </div>
      <div className="p-2 ms-auto" id='filterCategoryBlock'>
      <label className='formLabel' hidden htmlFor='filterCategory'>CATEGORY:</label>
        <select
        className='input'
        id='filterCategory'
        // name=''
        // value={}
        // onChange={}
        >
            <option value={''}>CATEGORIES</option>
        </select>
      </div>
      <div className="p-2" id='filterSeverityBlock'>
         <label className='formLabel' htmlFor='filterSeverity' hidden>SEVERITY:</label>
        <select
        className='input'
        id='filterSeverity'
        // name=''
        // value={}
        // onChange={}
        // ARIA ATTRIBUTES:
        aria-label='filter by severity'
        >
            <option value={''}>SELECT</option>
            {SEVERITIES.map((severity) => (
                <option key={severity} value={severity}>{severity}</option>
            ))}
        </select>
      </div>
    </Stack>
              <Stack direction="horizontal" gap={3}>
      <div className="p-2"></div>
      <div className="p-2 ms-auto"></div>
      <div className="vr" />
      <div className="p-2">
        <Button
        variant='light'
        id='submitFilterBtn'
        type='submit'
        // disabled={}
        // ARIA ATTRIBUTES:
        aria-label='Apply Filters Button'
        ><SearchAlert aria-hidden='true' focusable='false' size={20}/> APPLY FILTERS</Button>
      </div>
    </Stack>
        </div>

    </form>
  )
}
