import React from 'react'

export default function UserConsentList() {
  return (
    <div className='userConsentWrapper'>
        <table id='userConsentTable'>
            <thead>
                <tr>
                    <th colSpan={4}>
                        USERS
                    </th>
                </tr>
                <tr>
                    <th>USERNAME:</th>
                    <th>FULL NAME:</th>
                    <th>CONTACT DETAILS</th>
                    <th>ADDRESS</th>
                </tr>
            </thead>
            <tbody>
            {/* ONLY SHOW THE USERNAME and the data where consent was given by the user */}
                <tr>
                    <td>username</td>
                    <td>fullName</td>
                    <td>
                        <div id='consentContact'>
                            <span className='tableDataSpan'>
                            <p className='formDetailsLabel'>EMAIL:</p>
                            <p className='formDetailsValue'>email</p>
                            </span>
                            <span className='tableDataSpan'>
                                <p className='formDetailsLabel'>CONTACT NUMBER: </p>
                                <p className='formDetailsValue'>contact number</p>
                            </span>
                        </div>
                    </td>
                    <td>
                         <div id='consentAddress'>
                            <span className='tableDataSpan'>
                                <p className='formDetailsLabel'>STREET ADDRESS:</p>
                                <p className='formDetailsValue'>street address</p>
                            </span>
                            <span className='tableDataSpan'>
                                <p className='formDetailsLabel'>ADDRESS LINE 2:</p>
                            </span>
                            <span className='tableDataSpan'>
                                <p className='formDetailsLabel'>CITY/TOWN:</p>
                                <p className='formDetailsValue'>City/town</p>
                            </span>
                            <span className='tableDataSpan'>
                                <p className='formDetailsLabel'>PROVINCE:</p>
                                <p className='formDetailsValue'>province</p>
                            </span>
                        </div>
                    </td>
                </tr>
            </tbody>
        </table>
    </div>
  )
}
