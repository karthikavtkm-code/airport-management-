# 🤖 Interactive Chatbot with Booking System

## 🎯 Overview

Your Airport AI chatbot now supports **full interactive capabilities** including:

✅ **Action-Based Intent Recognition** - Detects when users want to perform actions vs get information  
✅ **Multi-Step Conversations** - Guides users through booking flows with context awareness  
✅ **Database Write Operations** - Books flights, transport, lounges, and tracks issues  
✅ **Interactive UI Components** - Beautiful buttons and quick replies for seamless interaction  

---

## 🚀 New Features

### 1️⃣ **Flight Booking** ✈️
Users can book flights through a conversational interface:

**Example:**
```
User: "Book a flight to New York"

Bot: Shows available flights with interactive buttons
User: Selects flight by clicking button or typing number
Bot: Asks for passenger count
User: "2"
Bot: Asks for seat preference (Window/Aisle/No preference)
User: Clicks "Window" button
Bot: Asks for special requests
User: "Vegetarian meal"
Bot: ✅ Confirms booking with reference number
```

**Features:**
- Real-time flight availability
- Passenger count selection
- Seat preferences
- Special requests (meals, accessibility, etc.)
- Automatic booking reference generation
- Price calculation

---

### 2️⃣ **Transport Booking** 🚖
Book taxis, shuttles, or rental cars:

**Example:**
```
User: "Book transport"

Bot: Shows transport options (Taxi $45 / Shuttle $15 / Rental $80)
User: Clicks "Taxi" button
Bot: Asks for pickup location
User: "Terminal 1"
Bot: Asks for destination
User: "Downtown Hotel"
Bot: Asks for date (YYYY-MM-DD)
User: "2026-01-30"
Bot: Asks for time (HH:MM)
User: "14:30"
Bot: ✅ Confirms transport booking
```

---

### 3️⃣ **Lounge Access Booking** 🛋️
Reserve business or premium lounge access:

**Example:**
```
User: "Book lounge"

Bot: Shows lounge options (Business $45 / Premium $75)
User: Clicks "Premium" button
Bot: Asks for date
User: "2026-01-30"
Bot: Asks for arrival time
User: "10:00"
Bot: ✅ Confirms lounge booking with amenities list
```

---

### 4️⃣ **Booking Management** 📋
View and manage all bookings:

**Commands:**
- `"Show my bookings"` - Lists all active bookings
- `"My reservations"` - Same as above
- `"Cancel FL-ABC123"` - Cancels booking by reference

**Example:**
```
User: "Show my bookings"

Bot: 📋 Your Bookings:

1. FL-XYZ789 - FLIGHT
   ✈️ AA123: NYC → LAX
   📅 2026-01-30
   💰 $700 | Status: confirmed

2. TR-ABC456 - TRANSPORT
   🚖 Taxi
   📅 2026-01-30
   💰 $45 | Status: confirmed
```

---

### 5️⃣ **Issue Reporting** 🎫
Report problems and track support tickets:

**Example:**
```
User: "Report an issue"

Bot: Shows issue categories (Baggage/Flight/Gate/Transport/Lounge/Other)
User: Clicks "Baggage Problem"
Bot: Asks for description
User: "My luggage was damaged during transit"
Bot: ✅ Issue Reported
     🎫 Issue ID: #42
     📝 Type: Baggage Problem
     ⚡ Priority: MEDIUM
     
     Our support team will contact you within 24 hours.
```

---

## 🎨 Interactive UI Components

### **Action Buttons**
Premium gradient buttons with hover effects:
- Smooth animations
- Ripple effect on hover
- Clear visual feedback
- Disabled state handling

### **Quick Replies**
Glassmorphic chips for fast responses:
- One-click selection
- Contextual suggestions
- Auto-disappear after use
- Mobile-optimized

---

## 🔐 Role-Based Access Control

### **Who Can Book?**
✅ **Passengers** - Full booking access  
✅ **Admin** - Full booking access  
✅ **Super Admin** - Full booking access  
❌ **Security** - Information only  
❌ **Ground Staff** - Information only  
❌ **Surveillance** - Information only  

### **Permissions:**
- All roles can view information within their scope
- Only passenger-facing roles can make bookings
- All users can report issues
- Booking history is user-specific

---

## 💾 Database Schema

### **chatbot_bookings**
Stores all bookings made through the chatbot:

| Column | Type | Description |
|--------|------|-------------|
| id | INT | Primary key |
| user_id | INT | User who made booking |
| booking_type | ENUM | flight/transport/lounge |
| booking_reference | VARCHAR(50) | Unique reference (e.g., FL-ABC123) |
| flight_id | INT | Foreign key to flights table |
| origin | VARCHAR(100) | Pickup/departure location |
| destination | VARCHAR(100) | Drop-off/arrival location |
| booking_date | DATE | Service date |
| booking_time | TIME | Service time |
| passengers | INT | Number of passengers |
| seat_preference | VARCHAR(50) | Window/Aisle/etc. |
| special_requests | TEXT | User requests |
| status | ENUM | pending/confirmed/cancelled/completed |
| total_amount | DECIMAL(10,2) | Price |
| created_at | TIMESTAMP | Booking creation time |
| updated_at | TIMESTAMP | Last update time |

### **chatbot_issues**
Tracks user-reported issues:

| Column | Type | Description |
|--------|------|-------------|
| id | INT | Primary key (Issue ID) |
| user_id | INT | User who reported |
| issue_type | VARCHAR(100) | Category of issue |
| description | TEXT | Detailed description |
| priority | ENUM | low/medium/high/urgent |
| status | ENUM | open/in_progress/resolved/closed |
| assigned_to | INT | Support staff assigned |
| created_at | TIMESTAMP | Report time |
| resolved_at | TIMESTAMP | Resolution time |

---

## 🧠 Conversation State Management

### **How It Works:**
1. **Intent Detection** - AI analyzes message to determine user's goal
2. **State Creation** - System creates conversation context
3. **Multi-Step Flow** - Guides user through required information
4. **Data Collection** - Stores responses in temporary state
5. **Action Execution** - Completes booking/action
6. **State Reset** - Clears context for next conversation

### **State Timeout:**
- Conversations expire after **15 minutes** of inactivity
- User can type `"cancel"` or `"reset"` to start over
- State is automatically cleaned up

### **Context Preservation:**
```javascript
State = {
    intent: 'BOOK_FLIGHT',
    step: 2,
    data: {
        selectedFlight: {...},
        passengers: 2,
        // ... collected data
    },
    lastActivity: timestamp
}
```

---

## 📝 Example Conversations

### **Complete Flight Booking Flow:**

```
👤 User: "I want to book a flight"

🤖 Bot: ✈️ Available Flights:

1. AA123 - NYC → LAX
   📅 Jan 30, 2:30 PM | 🚪 Gate A12

2. UA456 - NYC → LAX
   📅 Jan 30, 5:45 PM | 🚪 Gate B23

💬 Reply with the number (1-2) to select

[Quick Reply Buttons: "1. AA123" | "2. UA456"]

---

👤 User: *clicks "1. AA123"*

🤖 Bot: ✅ Selected: AA123
NYC → LAX

👥 How many passengers? (1-9)

[Quick Reply Buttons: "1 Passenger" | "2 Passengers" | "3 Passengers"]

---

👤 User: *clicks "2 Passengers"*

🤖 Bot: 🪑 Seat Preference:

[Action Buttons: "🪟 Window" | "🚶 Aisle" | "🤷 No Preference"]

---

👤 User: *clicks "Window"*

🤖 Bot: 📝 Any special requests?
(e.g., 'vegetarian meal', 'extra legroom')

💬 Type your request or 'none'

---

👤 User: "Vegetarian meal please"

🤖 Bot: ✅ **Booking Confirmed!**

📋 Booking Reference: FL-2026-XYZ789
✈️ Flight: AA123
🛫 Route: NYC → LAX
👥 Passengers: 2
💰 Total: $700
🪑 Seat: Window
📝 Special: Vegetarian meal please

Your e-ticket has been sent to your email.

💡 Type 'my bookings' to view all reservations.
```

---

## 🎯 Intent Detection Examples

The chatbot automatically detects user intent:

| User Message | Detected Intent | Action |
|--------------|----------------|--------|
| "Book a flight to Paris" | BOOK_FLIGHT | Start flight booking flow |
| "I need a taxi" | BOOK_TRANSPORT | Start transport booking |
| "Reserve lounge access" | BOOK_LOUNGE | Start lounge booking |
| "Show my bookings" | CHECK_BOOKING | Display user's bookings |
| "Cancel FL-ABC123" | CANCEL_BOOKING | Cancel specified booking |
| "Report baggage issue" | REPORT_ISSUE | Start issue reporting |
| "What flights are delayed?" | INFO_QUERY | Show flight information |

---

## 🛠️ Technical Architecture

### **Backend Components:**

1. **conversationState.js** - Manages multi-step dialog state
   - In-memory state storage (use Redis for production)
   - Automatic cleanup of expired states
   - Intent detection engine

2. **bookingHandler.js** - Handles all booking operations
   - Flight booking with validation
   - Transport booking
   - Lounge booking
   - Booking cancellation
   - Issue reporting

3. **chatbotController.js** - Main controller
   - Intent routing
   - Conversation flow management
   - RBAC enforcement
   - Response formatting

### **Frontend Components:**

1. **Chatbot.jsx** - React component
   - Message rendering
   - Interactive button handling
   - Quick reply support
   - Real-time updates

2. **Chatbot.css** - Premium styling
   - Glassmorphism effects
   - Smooth animations
   - Responsive design
   - Dark mode optimized

---

## 🚀 Usage Guide

### **For Passengers:**

**Book a Flight:**
```
"Book flight"
"I want to fly to London"
"Reserve a flight"
```

**Book Transport:**
```
"Book a taxi"
"I need transport"
"Reserve shuttle"
```

**Book Lounge:**
```
"Book lounge"
"Reserve lounge access"
"Premium lounge"
```

**Manage Bookings:**
```
"My bookings"
"Show reservations"
"Cancel FL-ABC123"
```

**Report Issues:**
```
"Report issue"
"I have a problem"
"Baggage complaint"
```

**Get Information:**
```
"Flight status"
"Gate information"
"What flights are delayed?"
```

### **For Staff:**

Staff roles (Security, Ground Staff) can:
- Get information within their permissions
- Report issues
- View system status

But cannot:
- Make bookings
- Cancel bookings

---

## 🎨 UI/UX Features

### **Visual Design:**
- ✨ Glassmorphism with backdrop blur
- 🌙 Dark mode optimized
- 🎨 Gradient buttons with hover effects
- 💫 Smooth micro-animations
- 📱 Fully responsive

### **Interaction Patterns:**
- 🔘 Click buttons for quick actions
- 💬 Type for custom responses
- 🔄 Real-time feedback
- ⚡ Instant validation
- 🎯 Context-aware suggestions

### **Accessibility:**
- Keyboard navigation support
- Clear visual feedback
- Error messages
- Loading states
- Disabled state handling

---

## 🔧 Configuration

### **Booking Prices (in bookingHandler.js):**
```javascript
Flight: $350 per passenger (base price)
Taxi: $45
Shuttle: $15
Rental Car: $80/day
Business Lounge: $45
Premium Lounge: $75
```

### **State Timeout (in conversationState.js):**
```javascript
const STATE_TIMEOUT = 15 * 60 * 1000; // 15 minutes
```

### **Role Permissions (in chatbotController.js):**
```javascript
RBAC_RULES = {
    'Passenger': { canBook: true },
    'Admin': { canBook: true },
    // ... etc
}
```

---

## 🐛 Troubleshooting

### **Chatbot not showing interactive buttons:**
- Check browser console for errors
- Verify backend is returning `buttons` or `quickReplies` in response
- Ensure CSS is loaded properly

### **Booking not saving:**
- Verify database tables exist (run migration)
- Check user authentication
- Review backend logs for errors

### **Conversation state lost:**
- Check if 15 minutes have passed (timeout)
- User may have typed "cancel" or "reset"
- Browser refresh clears state

### **Permission denied:**
- Verify user role in database
- Check RBAC_RULES configuration
- Ensure user is authenticated

---

## 📊 Analytics & Monitoring

### **Track Booking Metrics:**
```sql
-- Total bookings by type
SELECT booking_type, COUNT(*) as total
FROM chatbot_bookings
GROUP BY booking_type;

-- Revenue by booking type
SELECT booking_type, SUM(total_amount) as revenue
FROM chatbot_bookings
WHERE status = 'confirmed'
GROUP BY booking_type;

-- Popular destinations
SELECT destination, COUNT(*) as bookings
FROM chatbot_bookings
WHERE booking_type = 'flight'
GROUP BY destination
ORDER BY bookings DESC
LIMIT 10;
```

### **Track Issues:**
```sql
-- Open issues by priority
SELECT priority, COUNT(*) as count
FROM chatbot_issues
WHERE status = 'open'
GROUP BY priority;

-- Most common issue types
SELECT issue_type, COUNT(*) as count
FROM chatbot_issues
GROUP BY issue_type
ORDER BY count DESC;
```

---

## 🚀 Future Enhancements

Potential additions:
- [ ] Payment gateway integration
- [ ] Email/SMS confirmations
- [ ] Calendar integration
- [ ] Multi-language support
- [ ] Voice input/output
- [ ] AI-powered recommendations
- [ ] Loyalty program integration
- [ ] Group booking support
- [ ] Seat map visualization
- [ ] Real-time pricing

---

## 📞 Support

For issues or questions:
1. Check browser console for errors
2. Review backend logs
3. Verify database connectivity
4. Test with different user roles

---

**Built with ❤️ for seamless airport experiences**

🎯 **Your chatbot is now a full-service booking assistant!**
