export const moduleConfigs = {
    // GROUND OPERATIONS - Handled by OperationsInfrastructureDashboard
    // 'Ground Staff': { ... },
    // 'Security Personnel': { ... },
    // 'Baggage Handling Personnel': { ... },
    // 'Terminal': { ... },
    // 'Gates': { ... },

    // PASSENGER SERVICES
    'Passengers': {
        resource: 'passengers',
        title: 'Passenger Directory',
        columns: [{ key: 'name', label: 'Name' }, { key: 'passport_no', label: 'Passport' }, { key: 'email', label: 'Email' }],
        fields: [{ name: 'name', label: 'Full Name' }, { name: 'passport_no', label: 'Passport No' }, { name: 'email', label: 'Email' }]
    },


    // SAFETY & SECURITY
    'Surveillance': {
        resource: 'surveillance',
        title: 'Surveillance Systems',
        columns: [{ key: 'camera_location', label: 'Location' }, { key: 'status', label: 'Status', type: 'badge' }, { key: 'last_check', label: 'Last Check' }],
        fields: [
            { name: 'camera_location', label: 'Location' },
            { name: 'status', label: 'Status', type: 'select', options: ['Active', 'Offline'] },
            { name: 'last_check', label: 'Last Check', type: 'date' }
        ]
    },
    'Emergency Response': {
        resource: 'emergency',
        title: 'Emergency Response Cases',
        columns: [{ key: 'case_type', label: 'Type' }, { key: 'location', label: 'Location' }, { key: 'status', label: 'Status', type: 'badge' }],
        fields: [{ name: 'case_type', label: 'Case Type' }, { name: 'location', label: 'Location' }, { name: 'status', label: 'Status', type: 'select', options: ['Open', 'Resolved', 'Critical'] }]
    }
};
