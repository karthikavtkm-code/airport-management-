import React from 'react';
import StandardPage from '../components/StandardPage';

const PassengersPage = () => {
    const columns = [
        { key: 'name', label: 'Name' },
        { key: 'passport_no', label: 'Passport' }
    ];

    const formFields = [
        { name: 'name', label: 'Full Name', type: 'text', required: true },
        { name: 'age', label: 'Age', type: 'number', required: true },
        { name: 'passport_no', label: 'Passport Number', type: 'text', required: true },
        { name: 'flight', label: 'Flight Number', type: 'text', required: true },
        {
            name: 'gender',
            label: 'Gender',
            type: 'select',
            required: true,
            options: [
                { value: 'Male', label: 'Male' },
                { value: 'Female', label: 'Female' },
                { value: 'Other', label: 'Other' }
            ]
        },
        {
            name: 'status',
            label: 'Status',
            type: 'select',
            required: true,
            options: [
                { value: 'Booked', label: 'Booked' },
                { value: 'Checked In', label: 'Checked In' },
                { value: 'Boarded', label: 'Boarded' },
                { value: 'Cancelled', label: 'Cancelled' }
            ]
        }
    ];

    return (
        <StandardPage
            title="Passengers"
            apiEndpoint="/api/resources/passengers"
            columns={columns}
            formFields={formFields}
            searchPlaceholder="Search passengers..."
            onViewDetails={(passenger) => console.log('View passenger details:', passenger)}
        />
    );
};

export default PassengersPage;
