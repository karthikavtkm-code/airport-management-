# Standard Page System - Implementation Guide

## Overview
A standardized page template system has been created for consistent layout across all modules in the Airport Management System.

## Standard Layout Structure

Every page follows this consistent structure:

```
┌─────────────────────────────────────────────────────┐
│  Page Title          [Search] [Refresh] [Add New]   │
├─────────────────────────────────────────────────────┤
│                                                      │
│  ┌──────────────────────────────────────────────┐  │
│  │  Column 1 │ Column 2 │ Column 3 │ Actions   │  │
│  ├──────────────────────────────────────────────┤  │
│  │  Data     │ Data     │ Data     │ [E] [D]   │  │
│  │  Data     │ Data     │ Data     │ [E] [D]   │  │
│  └──────────────────────────────────────────────┘  │
│                                                      │
└─────────────────────────────────────────────────────┘
```

## Components Created

### 1. StandardPage Component
**Location**: `src/components/StandardPage.jsx`

**Props**:
- `title` - Page title (e.g., "Pilots", "Flights")
- `apiEndpoint` - API endpoint for CRUD operations
- `columns` - Array of column definitions
- `formFields` - Array of form field definitions
- `searchPlaceholder` - Placeholder text for search box
- `customActions` - Optional custom action buttons
- `onViewDetails` - Optional custom view details handler

### 2. StandardPage CSS
**Location**: `src/components/StandardPage.css`

Provides consistent styling for:
- Top bar with title and actions
- Search box
- Data tables
- Forms and modals
- Action buttons
- Status badges

## How to Create a New Page

### Step 1: Define Columns

```javascript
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
];
```

**Column Properties**:
- `key` - Data field name
- `label` - Column header text
- `render` - Optional custom render function

### Step 2: Define Form Fields

```javascript
const formFields = [
    { name: 'name', label: 'Full Name', type: 'text', required: true },
    { name: 'age', label: 'Age', type: 'number', required: true },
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
];
```

**Field Types**:
- `text` - Text input
- `number` - Number input
- `email` - Email input
- `date` - Date picker
- `datetime-local` - Date and time picker
- `select` - Dropdown
- `textarea` - Multi-line text

### Step 3: Use StandardPage Component

```javascript
import React from 'react';
import StandardPage from '../components/StandardPage';

const MyPage = () => {
    return (
        <StandardPage
            title="My Page"
            apiEndpoint="/api/mydata"
            columns={columns}
            formFields={formFields}
            searchPlaceholder="Search..."
        />
    );
};

export default MyPage;
```

## Example Pages Created

### 1. Pilots Page
**File**: `src/pages/PilotsPage.jsx`

**Columns**:
- Pilot ID
- Name
- Age
- License No
- Assigned Flight
- Status

**Form Fields**:
- Full Name (text)
- Age (number)
- License Number (text)
- Assigned Flight (text)
- Status (select: Active, On Leave, Standby)

### 2. Flights Page
**File**: `src/pages/FlightsPage.jsx`

**Columns**:
- Flight No
- Aircraft
- Pilot
- Route
- Status
- Departure Time
- Arrival Time

**Form Fields**:
- Flight Number (text)
- Aircraft (text)
- Pilot (text)
- Route (text)
- Status (select: Scheduled, Boarding, In Flight, Delayed, Cancelled, Arrived)
- Departure Time (datetime-local)
- Arrival Time (datetime-local)

### 3. Passengers Page
**File**: `src/pages/PassengersPage.jsx`

**Columns**:
- Passenger ID
- Name
- Age
- Passport No
- Flight
- Status

**Form Fields**:
- Full Name (text)
- Age (number)
- Passport Number (text)
- Flight Number (text)
- Gender (select: Male, Female, Other)
- Status (select: Booked, Checked In, Boarded, Cancelled)

## Complete Page List to Create

### Administration
1. ✅ Users - Already created (UserManagement.jsx)
2. ✅ Roles - Already created (RoleManagement.jsx)
3. ⚠️ Permissions - Use StandardPage

### Operations
1. ✅ Flights - Created (FlightsPage.jsx)
2. ⚠️ Flight Schedule - Use StandardPage
3. ⚠️ Aircraft - Use StandardPage
4. ✅ Pilots - Created (PilotsPage.jsx)
5. ⚠️ Cabin Crew - Use StandardPage
6. ⚠️ Flight Status - Use StandardPage
7. ⚠️ Flight Routes - Use StandardPage

### Ground Operations
1. ⚠️ Ground Staff - Use StandardPage
2. ⚠️ Security Personnel - Use StandardPage
3. ⚠️ Baggage Handling - Use StandardPage
4. ⚠️ Maintenance - Use StandardPage
5. ⚠️ Terminal - Use StandardPage
6. ⚠️ Gates - Use StandardPage
7. ⚠️ Check-in Counters - Use StandardPage
8. ⚠️ Runway - Use StandardPage

### Passenger Services
1. ✅ Passengers - Created (PassengersPage.jsx)
2. ⚠️ Booking - Use StandardPage
3. ⚠️ Tickets - Use StandardPage
4. ⚠️ Boarding Pass - Use StandardPage
5. ⚠️ Seat Assignment - Use StandardPage
6. ⚠️ Baggage - Use StandardPage
7. ⚠️ Lounge - Use StandardPage

### Safety & Security
1. ⚠️ Security Staff - Use StandardPage
2. ⚠️ Surveillance - Use StandardPage
3. ⚠️ Emergency Response - Use StandardPage

### Reports & Monitoring
1. ⚠️ Flight Reports - Use StandardPage
2. ⚠️ Passenger Reports - Use StandardPage
3. ⚠️ Delay Reports - Use StandardPage
4. ⚠️ Revenue Reports - Use StandardPage

## Features Included

### Top Bar
- ✅ Page title with gradient styling
- ✅ Search box with icon
- ✅ Refresh button
- ✅ Add New button

### Table
- ✅ Responsive design
- ✅ Hover effects
- ✅ Loading state
- ✅ Empty state
- ✅ Custom column rendering
- ✅ Status badges
- ✅ ID badges

### Actions
- ✅ View (optional)
- ✅ Edit
- ✅ Delete
- ✅ Custom actions support

### Forms
- ✅ Add new items
- ✅ Edit existing items
- ✅ Delete confirmation
- ✅ Field validation
- ✅ Multiple field types
- ✅ Required field indicators

### Search
- ✅ Real-time filtering
- ✅ Searches all fields
- ✅ Case-insensitive

## Styling Features

### Colors
- **Primary**: #0ea5e9 (Sky Blue)
- **Success**: #10b981 (Green)
- **Danger**: #ef4444 (Red)
- **Warning**: #f59e0b (Amber)

### Status Badges
- **Active/On Time/Confirmed**: Green
- **Inactive/Cancelled**: Red
- **Delayed/Pending**: Amber
- **Boarding/In Progress**: Blue

### Animations
- ✅ Fade in on page load
- ✅ Hover effects on rows
- ✅ Button hover animations
- ✅ Modal slide-up animation

## Responsive Design
- ✅ Desktop: Full layout
- ✅ Tablet: Adjusted spacing
- ✅ Mobile: Stacked layout, scrollable table

## API Integration

### Expected API Endpoints
```
GET    /api/{resource}       - Fetch all items
POST   /api/{resource}       - Create new item
PUT    /api/{resource}/:id   - Update item
DELETE /api/{resource}/:id   - Delete item
```

### Expected Response Format
```json
[
    {
        "id": 1,
        "name": "Example",
        "status": "Active",
        ...
    }
]
```

## Customization Options

### Custom Render Functions
```javascript
{
    key: 'status',
    label: 'Status',
    render: (value, item) => (
        <span className={`status-badge ${value.toLowerCase()}`}>
            {value}
        </span>
    )
}
```

### Custom Actions
```javascript
<StandardPage
    customActions={(item) => (
        <button onClick={() => handleCustomAction(item)}>
            Custom
        </button>
    )}
/>
```

### Custom View Details
```javascript
<StandardPage
    onViewDetails={(item) => {
        // Custom view logic
        console.log('Viewing:', item);
    }}
/>
```

## Best Practices

1. **Consistent Naming**: Use plural for page titles (Pilots, Flights, Passengers)
2. **ID Formatting**: Use id-badge class for IDs
3. **Status Badges**: Use status-badge class with appropriate status class
4. **Required Fields**: Mark with asterisk (*)
5. **Search Placeholders**: Be specific (e.g., "Search pilots by name or license...")
6. **Column Keys**: Match API response field names exactly
7. **Form Field Names**: Match API request field names exactly

## Next Steps

To create remaining pages, simply:
1. Copy one of the example pages
2. Update the title
3. Update the API endpoint
4. Define appropriate columns
5. Define appropriate form fields
6. Import and use in Dashboard routing

---

**Status**: ✅ Template System Complete
**Pages Created**: 3 (Pilots, Flights, Passengers)
**Remaining Pages**: ~30 (can be created quickly using template)
