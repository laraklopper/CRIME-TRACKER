/*categories.js
Seed list for the Category collection (models/categorySchema.js).
Created by GET /alerts/categories the first time the collection is empty.
- name: shown in the ReportForm.js CATEGORY select (slug is generated from the name)
- icon: lucide icon name (kebab-case), e.g. <DynamicIcon name={category.icon}/> from 'lucide-react/dynamic'
- defaultSeverity: filled into the SEVERITY select when the category is picked (SEVERITIES in util/schemaUtil.js)
- sortOrder: order in the select ('Other' is always last)

Armed robbery, House burglary, Business burglary, Vehicle hijacking, Vehicle theft, Theft from vehicle, Cable / infrastructure theft, Assault, Suspicious activity,
 Vandalism, Fraud / scam, Shots fired, Other*/
const seedList = [
    { name: 'Armed robbery', icon: 'shield-alert', defaultSeverity: 'critical', isActive: true, sortOrder: 1 },
    { name: 'House burglary', icon: 'house', defaultSeverity: 'high', isActive: true, sortOrder: 2 },
    { name: 'Business burglary', icon: 'store', defaultSeverity: 'high', isActive: true, sortOrder: 3 },
    { name: 'Vehicle hijacking', icon: 'car-front', defaultSeverity: 'critical', isActive: true, sortOrder: 4 },
    { name: 'Vehicle theft', icon: 'car', defaultSeverity: 'high', isActive: true, sortOrder: 5 },
    { name: 'Theft from vehicle', icon: 'package-open', defaultSeverity: 'medium', isActive: true, sortOrder: 6 },
    { name: 'Cable / infrastructure theft', icon: 'cable', defaultSeverity: 'medium', isActive: true, sortOrder: 7 },
    { name: 'Assault', icon: 'hand-fist', defaultSeverity: 'high', isActive: true, sortOrder: 8 },
    { name: 'Suspicious activity', icon: 'eye', defaultSeverity: 'low', isActive: true, sortOrder: 9 },
    { name: 'Vandalism', icon: 'spray-can', defaultSeverity: 'low', isActive: true, sortOrder: 10 },
    { name: 'Fraud / scam', icon: 'credit-card', defaultSeverity: 'medium', isActive: true, sortOrder: 11 },
    { name: 'Shots fired', icon: 'crosshair', defaultSeverity: 'critical', isActive: true, sortOrder: 12 },
    { name: 'Other', icon: 'circle-help', defaultSeverity: 'medium', isActive: true, sortOrder: 99 },
];

module.exports = { seedList };
