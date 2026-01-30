const hierarchyRules = {
    'Airport': ['Administration', 'Operations', 'Ground Operations', 'Passenger Services', 'Safety & Security', 'Reports & Monitoring'],

    // Administration
    'Administration': ['Users', 'Roles', 'Permissions'],

    // Operations
    'Operations': ['Flights', 'Flight Routes'],
    'Flights': ['Flight Schedule', 'Aircraft', 'Pilots', 'Cabin Crew', 'Flight Status'],
    'Flight Routes': ['Origin', 'Destination', 'Stops (Layover)'],

    // Ground Operations
    'Ground Operations': ['Ground Staff', 'Terminal', 'Runway'],
    'Ground Staff': ['Security Personnel', 'Baggage Handling Personnel', 'Maintenance Personnel'],
    'Terminal': ['Gates', 'Check-in Counters'],

    // Passenger Services
    'Passenger Services': ['Passengers', 'Baggage', 'Lounge', 'Transport Services'],
    'Passenger Service': ['Passengers', 'Baggage', 'Lounge', 'Transport Services'],
    'Passengers': ['Booking', 'Tickets', 'Boarding Pass', 'Seat Assignment'],
    'Baggage': ['Check-in Bag', 'Lost & Found'],
    'Transport Services': ['Taxi', 'Shuttle Bus'],

    // Safety & Security
    'Safety & Security': ['Security Staff', 'Surveillance', 'Emergency Response'],

    // Reports & Monitoring
    'Reports & Monitoring': ['Flight Reports', 'Passenger Reports', 'Delay Reports', 'Revenue Reports']
};

const topLevelNodes = ['Airport'];

const validateHierarchy = (parentType, childType) => {
    if (!parentType) {
        if (topLevelNodes.includes(childType)) return { valid: true };
        return { valid: false, message: `Cannot create ${childType} at top level. Only ${topLevelNodes.join(', ')} are allowed.` };
    }

    const allowedChildren = hierarchyRules[parentType] || [];
    if (allowedChildren.includes(childType)) {
        return { valid: true };
    }

    return {
        valid: false,
        message: `Cannot create ${childType} under ${parentType} - only ${allowedChildren.length > 0 ? allowedChildren.join(', ') : 'no children'} can be contained here.`
    };
};

module.exports = { validateHierarchy, hierarchyRules, topLevelNodes };
