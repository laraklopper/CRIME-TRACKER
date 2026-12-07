import React from 'react'
import Stack from 'react-bootstrap/Stack';
import Button from 'react-bootstrap/Button';
import { SearchAlert } from 'lucide-react';
export default function FilterAlerts() {
  return (
    <form id='filterForm'>
        <div id='filterFormInput'>
              <Stack direction="horizontal" gap={3}>
      <div className="p-2">First item</div>
      <div className="p-2 ms-auto">Second item</div>
      <div className="p-2">Third item</div>
    </Stack>
              <Stack direction="horizontal" gap={3}>
      <div className="p-2">First item</div>
      <div className="p-2 ms-auto">Second item</div>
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
