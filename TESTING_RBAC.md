# RBAC & SSO Testing Guide

This guide helps you verify the Role-Based Access Control (RBAC), Single Sign-On (SSO), and Auto-Redirection features.

## 1. Demo Credentials
**Password for all users:** `password123`

| Username | Role | Primary Access | Auto-Redirect To |
| :--- | :--- | :--- | :--- |
| **`admin_demo`** | Admin | Full Access | Global Dashboard (Airport) |
| **`crew_demo`** | Crew | Flight Operations | Operations Manager |
| **`ground_demo`** | Ground Staff | Ground Ops, Terminal, Transport | Ground Operations Dashboard |
| **`security_demo`** | Security | Security, Emergency, Reports | Safety & Security Dashboard |
| **`pax_demo`** | Passenger | Booking, Services, Lounge | Passenger Services Dashboard |

## 2. Testing Scenarios

### Test A: SSO & Auto-Redirection
1. **Log out** if currently logged in.
2. Log in as **`crew_demo`** / `password123`.
3. **Observe:** The system automatically redirects you to the **Operations** module. You do not land on the generic "Airport" page.
4. **Sidebar:** Verify you only see "Operations" and "Reports & Monitoring". Rest are hidden.

### Test B: Ground Staff & Action Control
1. Log in as **`ground_demo`**.
2. **Observe:** Redirects to **Ground Operations**.
3. Navigate to **Terminal** -> **Gates**.
4. You should see "Add/Edit" buttons (Ground Staff has Create/Update on Terminal).
5. Compare with `crew_demo` who would not see "Ground Operations" at all.

### Test C: Passenger View
1. Log in as **`pax_demo`**.
2. **Sidebar:** Only "Passenger Services" allows you to book/view tickets.
3. Try to access `/admin` or other routes directly (if backend secured) -> Middleware blocks (Future step). Frontend Sidebar simply hides the links.

### Test D: Admin Override
1. Log in as **`admin_demo`**.
2. **Observe:** You see the Full Tree (Airport, Administration, Operations, etc.).
3. You have full **CRUD** (Create, Read, Update, Delete) access on all pages.

## 3. Technical Implementation
- **SSO:** Handled via persistent JWT tokens in `AuthContext`.
- **RBAC Matrix:** Defined in `frontend/src/utils/rbac.js`.
- **Redirect:** Logic in `Sidebar.jsx` detects role on load and selects the appropriate module.
