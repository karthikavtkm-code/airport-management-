<<<<<<< HEAD
# 🛫 Airport Management System - Complete Guide

## ✨ Overview
A premium, full-stack airport management system with a beautiful hierarchical sidebar featuring animated gradients, smooth transitions, and comprehensive hierarchy visualization.

---

## 🚀 Quick Start

### Prerequisites
- Node.js (v14 or higher)
- MySQL Server running on port 3307
- npm or yarn package manager

### Installation & Setup

1. **Install Dependencies**
   ```bash
   # Install frontend dependencies
   cd frontend
   npm install

   # Install backend dependencies
   cd ../backend
   npm install
   ```

2. **Configure Environment**
   - Ensure MySQL is running on port 3307
   - Backend `.env` should have:
     ```
     DB_HOST=localhost
     DB_USER=root
     DB_PASS=your_password
     DB_NAME=airport_db_5
     DB_PORT=3307
     JWT_SECRET=your_secret_key
     PORT=5000
     ```

3. **Initialize Database**
   ```bash
   cd backend
   node seed-full.js
   ```
   This creates **50+ hierarchical nodes** with the complete airport structure

4. **Start Development Servers**
   ```bash
   # Terminal 1 - Frontend
   cd frontend
   npm run dev
   # Runs on http://localhost:5173

   # Terminal 2 - Backend
   cd backend
   npm run dev
   # Runs on http://localhost:5000
   ```

5. **Access Application**
   - Open browser: http://localhost:5173
   - Login: **admin** / **admin123**

---

## ☁️ Cloud Infrastructure
The system is transitioning to a fully cloud-hosted architecture:
- **Cloud Storage**: Multimedia assets, user documents, and logs are managed via centralized object storage.
- **Managed Databases**: Secure Cloud SQL (MySQL) and Redis for high-availability data access.
- **Scalability**: Designed to handle real-time flight data streaming across multiple terminals.
- **Documentation**: See `CLOUD_STORAGE_DESIGN.md` for detailed specifications.

---

## 🎨 Sidebar Features

### Visual Design
- ✨ **Animated Header**: Dynamic blue gradient with shimmer effect
- 🎯 **6-Level Hierarchy**: Fully supports deep nesting
- 🔄 **Smooth Transitions**: 0.25s cubic-bezier animations
- 🎨 **Gradient Backgrounds**: Premium visual styling
- 💫 **Hover Effects**: 3D transforms (rotate + scale + slide)
- 🔵 **Selection Indicator**: Blue left border that grows
- 📊 **Connection Lines**: Visual tree structure lines

### Interactive Elements
- **Click**: Select and expand/collapse nodes
- **Hover**: Shows interactive preview states
- **Scroll**: Navigate deep hierarchies
- **Mobile**: Responsive with slide-in menu

---

## 📊 Complete Hierarchy Structure

```
🏢 International Airport Hub
├── 🚪 Terminal 1
│   ├── 📍 Concourse A
│   │   ├── 🎫 Gate A1 (85% utilization)
│   │   │   └── ✈️ Flight BA-101 to London (Boarding, 180 passengers)
│   │   │       ├── 👥 Economy Class (150 pax)
│   │   │       └── 👥 Business Class (30 pax)
│   │   └── 🎫 Gate A2 (72% utilization)
│   │       └── ✈️ Flight EK-203 to Dubai (Scheduled, 220 pax)
│   ├── 📍 Concourse B
│   │   ├── 🎫 Gate B1
│   │   └── 🎫 Gate B2
│   ├── ✓ Check-in Hall A
│   │   ├── 📋 Counter 1-10
│   │   ├── 📋 Counter 11-20
│   │   └── 🧳 Baggage Drop Zone
│   ├── 🛡️ Security Checkpoint 1
│   │   ├── 🖥️ Screening Point Alpha
│   │   └── 📋 Immigration Queue 1
│   └── ☕ Premium Lounges
│       ├── ☕ Executive Business Lounge (45 guests)
│       └── 👥 General Waiting Area (200 guests)
└── 🚪 Terminal 2
    └── 📍 Concourse C
        └── 🎫 Gate C1

⚙️ Airport Operations Center
├── 📻 Flight Operations Management
│   ├── 🧭 Arrival Management System
│   └── ✈️ Departure Management System
├── 🔧 Ground Handling Services
│   ├── 🧳 Baggage Handling System
│   └── 📍 Aircraft Parking Bay
├── 🔧 Maintenance Department
│   ├── ⚡ Runway 09/27 Maintenance
│   └── ⚙️ Equipment Maintenance Shop
└── 🛡️ Security Operations
    ├── 🖥️ CCTV Control Room
    └── 🚨 Emergency Response Team

👥 Passenger Services Division
├── ℹ️ Information Desk Central
├── 🔍 Lost & Found Office
├── 🚌 Transport Services Hub
│   ├── 🚕 Taxi Stand
│   └── 🚌 Shuttle Bus Terminal
└── ♿ Special Assistance Center
    ├── ♿ Wheelchair Service Point
    └── 🏥 Medical Support Station
```

---

## 🛠️ Technical Stack

### Frontend
- **Framework**: React 19.2.3
- **Build Tool**: Vite 7.3.1
- **UI Library**: Lucide React (icons)
- **HTTP Client**: Axios
- **Styling**: CSS-in-JS with scoped styles
- **Animations**: CSS animations + Framer Motion

### Backend
- **Runtime**: Node.js
- **Framework**: Express 5.2.1
- **Database**: MySQL 8.0
- **Authentication**: JWT (JSON Web Tokens)
- **Password Hashing**: bcryptjs
- **Query Builder**: mysql2

### Database Schema
```sql
-- Users table
users (
  id, username, password, role, 
  assigned_node_id, created_at
)

-- Airport nodes table
airport_nodes (
  id, name, node_type, parent_id,
  status, passenger_count, departure_time,
  gate_utilization, created_at, updated_at
)
```

---

## 🎨 Design System

### Color Palette
```css
--primary: #2563eb      /* Primary Blue */
--primary-hover: #1d4ed8
--bg-main: #f8fafc      /* Light Gray Background */
--bg-card: #ffffff
--text-main: #1e293b    /* Dark Text */
--text-muted: #64748b   /* Muted Text */
--border: #e2e8f0       /* Light Border */
--success: #22c55e
--warning: #f59e0b
--danger: #ef4444
```

### Typography
- **Font Family**: Inter, system-ui
- **Base Size**: 0.9rem
- **Headings**: Bold (600-700)
- **Body**: Regular (400)

### Spacing
- **Sidebar Width**: 280px
- **Node Padding**: 0.65rem 0.85rem
- **Level Indentation**: 12px base + level margins
- **Border Radius**: 8-12px

---

## 📁 Project Structure

```
airport-management-system/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   └── Sidebar.jsx          ← Enhanced sidebar component
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx
│   │   │   └── Login.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
│
├── backend/
│   ├── controllers/
│   │   └── authController.js
│   ├── middleware/
│   │   └── auth.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   └── nodeRoutes.js
│   ├── schema.sql
│   ├── seed.js
│   ├── seed-full.js                 ← Complete hierarchy seeder
│   ├── server.js
│   ├── package.json
│   └── .env
│
├── SIDEBAR_GUIDE.md                 ← Sidebar documentation
├── STYLING_REFERENCE.css            ← CSS reference
├── health-check.ps1                 ← Health check script
└── README.md                        ← This file
```

---

## 🧪 Testing & Verification

### Health Check Script
Run the automated health check:
```bash
powershell -ExecutionPolicy Bypass -File health-check.ps1
```

This tests:
- ✅ Frontend accessibility
- ✅ Backend connectivity
- ✅ Authentication system
- ✅ Nodes API functionality
- ✅ Database connection
- ✅ Hierarchy data integrity

### Manual Testing
1. **Login Test**: Try logging in with admin/admin123
2. **Hierarchy Test**: Expand/collapse nodes
3. **Selection Test**: Click different nodes
4. **Hover Test**: Hover over nodes for effects
5. **Mobile Test**: Resize browser to test responsive design

---

## 🔐 User Management

### Default Users
| Username | Password  | Role      | Access Level |
|----------|-----------|-----------|--------------|
| admin    | admin123  | admin     | Full access  |
| manager  | sub123    | sub_level | Terminal 1   |

### Creating New Users
```bash
# Via backend API
POST /api/auth/register
{
  "username": "newuser",
  "password": "password123",
  "role": "sub_level",
  "assigned_node_id": 2
}
```

---

## 🚨 Troubleshooting

### Frontend not loading
```bash
# Check if Vite dev server is running
cd frontend
npm run dev
```

### Backend errors
```bash
# Check if MySQL is running
# Verify .env configuration
# Restart backend server
cd backend
npm run dev
```

### Database issues
```bash
# Re-seed database
cd backend
node seed-full.js
```

### Port conflicts
- Frontend default: 5173 (configurable in vite.config.js)
- Backend default: 5000 (configurable in .env)
- MySQL default: 3307 (configurable in .env)

---

## 📚 Additional Resources

- **Sidebar Guide**: `SIDEBAR_GUIDE.md` - Detailed sidebar documentation
- **Styling Reference**: `STYLING_REFERENCE.css` - CSS code reference
- **Health Check**: `health-check.ps1` - System verification script

---

## 🎯 Key Features

✨ **Premium Design**
- Animated gradients throughout
- Smooth cubic-bezier transitions
- Professional color palette
- Modern glassmorphism effects

🌳 **Hierarchical Structure**
- 6 levels deep support
- Visual connection lines
- Expandable/collapsible nodes
- Smart icon system

🔒 **Secure Authentication**
- JWT-based auth
- Role-based access control
- Password hashing with bcrypt
- Protected API routes

📊 **Rich Data Model**
- Real-time status tracking
- Passenger counts
- Gate utilization metrics
- Flight scheduling

📱 **Responsive Design**
- Mobile-friendly sidebar
- Touch-optimized interactions
- Adaptive layouts
- Smooth animations

---

## 🤝 Support

For issues or questions:
1. Check the troubleshooting section
2. Run the health check script
3. Review the documentation files
4. Check console logs for errors

---

## 🎉 You're All Set!

Open **http://localhost:5173** in your browser and enjoy exploring your premium airport management system with the beautiful hierarchical sidebar!

**Happy Managing! ✈️**
=======
**Edit a file, create a new file, and clone from Bitbucket in under 2 minutes**

When you're done, you can delete the content in this README and update the file with details for others getting started with your repository.

*We recommend that you open this README in another tab as you perform the tasks below. You can [watch our video](https://youtu.be/0ocf7u76WSo) for a full demo of all the steps in this tutorial. Open the video in a new tab to avoid leaving Bitbucket.*

---

## Edit a file

You’ll start by editing this README file to learn how to edit a file in Bitbucket.

1. Click **Source** on the left side.
2. Click the README.md link from the list of files.
3. Click the **Edit** button.
4. Delete the following text: *Delete this line to make a change to the README from Bitbucket.*
5. After making your change, click **Commit** and then **Commit** again in the dialog. The commit page will open and you’ll see the change you just made.
6. Go back to the **Source** page.

---

## Create a file

Next, you’ll add a new file to this repository.

1. Click the **New file** button at the top of the **Source** page.
2. Give the file a filename of **contributors.txt**.
3. Enter your name in the empty file space.
4. Click **Commit** and then **Commit** again in the dialog.
5. Go back to the **Source** page.

Before you move on, go ahead and explore the repository. You've already seen the **Source** page, but check out the **Commits**, **Branches**, and **Settings** pages.

---

## Clone a repository

Use these steps to clone from SourceTree, our client for using the repository command-line free. Cloning allows you to work on your files locally. If you don't yet have SourceTree, [download and install first](https://www.sourcetreeapp.com/). If you prefer to clone from the command line, see [Clone a repository](https://confluence.atlassian.com/x/4whODQ).

1. You’ll see the clone button under the **Source** heading. Click that button.
2. Now click **Check out in SourceTree**. You may need to create a SourceTree account or log in.
3. When you see the **Clone New** dialog in SourceTree, update the destination path and name if you’d like to and then click **Clone**.
4. Open the directory you just created to see your repository’s files.

Now that you're more familiar with your Bitbucket repository, go ahead and add a new file locally. You can [push your change back to Bitbucket with SourceTree](https://confluence.atlassian.com/x/iqyBMg), or you can [add, commit,](https://confluence.atlassian.com/x/8QhODQ) and [push from the command line](https://confluence.atlassian.com/x/NQ0zDQ).
>>>>>>> 5b8baf570c64b4858a051e16d1362c5a0b6a0e7a
