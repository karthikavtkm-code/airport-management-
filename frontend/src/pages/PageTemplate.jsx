// TEMPLATE: Copy this file to create a new standardized page
// Replace [PAGE_NAME], [API_ENDPOINT], and customize columns/formFields

import React from 'react';
import StandardPage from '../components/StandardPage';

const [PAGE_NAME]Page = () => {
    // Define table columns
    const columns = [
        {
            key: 'id',
            label: 'ID',
            render: (val) => <span className="id-badge">#{String(val).padStart(4, '0')}</span>
        },
        { key: 'name', label: 'Name' },
        {
            key: 'status',
            label: 'Status',
            render: (val) => <span className={`status-badge ${val?.toLowerCase()}`}>{val}</span>
        }
        // Add more columns as needed
    ];

    // Define form fields
    const formFields = [
        { name: 'name', label: 'Name', type: 'text', required: true },
        {
            name: 'status',
            label: 'Status',
            type: 'select',
            required: true,
            options: [
                { value: 'Active', label: 'Active' },
                { value: 'Inactive', label: 'Inactive' }
            ]
        }
        // Add more fields as needed
    ];

    return (
        <StandardPage
            title="[PAGE_NAME]"
            apiEndpoint="/api/[API_ENDPOINT]"
            columns={columns}
            formFields={formFields}
            searchPlaceholder="Search [PAGE_NAME]..."
            onViewDetails={(item) => console.log('View details:', item)} // Optional
        />
    );
};

export default [PAGE_NAME]Page;

/*
FIELD TYPES AVAILABLE:
- text
- number
- email
- date
- datetime-local
- select (requires options array)
- textarea

COMMON STATUS BADGES:
- active / on-time / confirmed (green)
- inactive / cancelled (red)
- delayed / pending (amber)
- boarding / in-progress (blue)

EXAMPLE COLUMNS:
{ key: 'id', label: 'ID', render: (val) => <span className="id-badge">#{String(val).padStart(4, '0')}</span> }
{ key: 'name', label: 'Name' }
{ key: 'email', label: 'Email' }
{ key: 'phone', label: 'Phone' }
{ key: 'created_date', label: 'Created Date' }
{ key: 'status', label: 'Status', render: (val) => <span className={`status-badge ${val?.toLowerCase()}`}>{val}</span> }

EXAMPLE FORM FIELDS:
{ name: 'name', label: 'Full Name', type: 'text', required: true }
{ name: 'email', label: 'Email', type: 'email', required: true }
{ name: 'phone', label: 'Phone', type: 'text' }
{ name: 'age', label: 'Age', type: 'number' }
{ name: 'date', label: 'Date', type: 'date' }
{ name: 'description', label: 'Description', type: 'textarea' }
{ 
    name: 'category', 
    label: 'Category', 
    type: 'select', 
    required: true,
    options: [
        { value: 'option1', label: 'Option 1' },
        { value: 'option2', label: 'Option 2' }
    ]
}
*/
