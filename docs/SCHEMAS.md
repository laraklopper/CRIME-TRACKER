# SCHEMAS

## userSchema

|Field| Data type| required | Notes|
|-----|--------|-------|---------|
|username| String | True| required for Login |
|fullName.firstName|True | Nested field |
|fullName.lastName| String |True|
|contactDetails.email | String |True
|contactDetails.contactNumber |
|dateOfBirth| Date| True | 
| address.streetAddress| String|
|address.line2 | String | False |
|address.city | String | True |nested field|
|address.province | String |True| nested field|
| residentialStatus | String | True | enum=[] 
|reputation| Number | False |  |
| password | String |True|