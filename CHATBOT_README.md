# Role-Based Chatbot for Airport Management System

## Overview

This is an enterprise-grade, role-based AI chatbot designed specifically for airport management operations. The chatbot provides intelligent, context-aware responses based on user permissions and roles, ensuring secure access to sensitive airport data while delivering real-time information.

## Features

### 🔐 Role-Based Access Control (RBAC)
- **Admin**: Full system access to all airport data and operations
- **Security**: Access to security, surveillance, passenger tracking, and flight information
- **Surveillance**: Monitoring capabilities for cameras, alerts, and security systems
- **Ground Staff**: Operations data including flights, baggage, maintenance, terminals, gates, and aircraft
- **Passenger**: Public-facing information like flights, baggage tracking, transport, gates, and lounges

### ✨ Key Capabilities

#### Flight Information
- Real-time flight status queries
- Search by flight number (e.g., "What's the status of FL123?")
- Filter by status (delayed, on-time, cancelled)
- Today's flight schedule
- Comprehensive flight statistics

#### Security & Surveillance
- Real-time security status monitoring
- Active camera counts
- Alert notifications
- Incident tracking
- Restricted to authorized personnel only

#### Baggage Tracking
- Recent baggage updates
- Baggage status queries
- Lost & found information

#### Gate & Terminal Information
- Gate availability status
- Terminal operations
- Real-time gate assignments

#### Aircraft Fleet Management
- Aircraft registration details
- Fleet status (Active, Maintenance, Retired)
- Model information

#### Transport Services
- Taxi stand locations
- Shuttle bus schedules
- Rental car information

#### Lounge Services
- Business and Premium lounge locations
- Amenities information
- Access requirements

### 🛡️ Security Features

1. **JWT Authentication**: All requests require valid authentication tokens
2. **Permission Validation**: Every query is validated against user role permissions
3. **Access Denial Responses**: Clear feedback when users attempt unauthorized access
4. **Audit Logging**: All chatbot interactions are logged with user details

### 🎨 User Interface

- **Glassmorphism Design**: Modern, premium aesthetic with backdrop blur effects
- **Dark Mode**: Eye-friendly dark theme optimized for 24/7 operations
- **Floating Widget**: Non-intrusive, always-accessible chatbot button
- **Smooth Animations**: Professional micro-animations for enhanced UX
- **Responsive Layout**: Works seamlessly on desktop and mobile devices
- **Real-time Updates**: No page reloads required

## Technical Architecture

### Backend

**Controller**: `backend/controllers/chatbotController.js`
- Natural language processing for query interpretation
- RBAC permission checking
- Database queries with parameterized statements (SQL injection prevention)
- Structured response formatting with emojis for better readability

**Routes**: `backend/routes/chatbotRoutes.js`
- POST `/api/chatbot/message` - Main chatbot endpoint
- Protected by `verifyToken` middleware

**Middleware**: `backend/middleware/auth.js`
- JWT token verification
- User role extraction
- Request authentication

### Frontend

**Component**: `frontend/src/components/Chatbot.jsx`
- React functional component with hooks
- Real-time message streaming
- Auto-scroll to latest messages
- Loading states and error handling
- Role-aware greeting messages

**Styles**: `frontend/src/components/Chatbot.css`
- Modern glassmorphism effects
- Gradient backgrounds
- Smooth transitions
- Custom scrollbar styling

## API Reference

### POST /api/chatbot/message

**Headers**:
```
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json
```

**Request Body**:
```json
{
  "message": "What flights are delayed?"
}
```

**Response** (Success):
```json
{
  "response": "📋 Flight Information:\n\n✈️ FL123: Delayed\n   NYC → LAX\n   Departure: 14:30 | Gate: A12"
}
```

**Response** (Access Denied):
```json
{
  "response": "⛔ Access Denied: You do not have permission to view this information."
}
```

## Usage Examples

### For Passengers
```
User: "What's the status of my flight FL456?"
Bot: "✈️ FL456: On Time
     NYC → SFO
     Departure: 15:45 | Gate: B23"

User: "Where can I find a taxi?"
Bot: "🚖 Transport Services:
     🚕 Taxi Stand: Terminal 1, Level 1
     🚌 Shuttle Bus: Departs every 15 minutes"
```

### For Ground Staff
```
User: "Show me aircraft status"
Bot: "✈️ Aircraft Fleet:
     ✈️ N12345 (Boeing 737): Active
     ✈️ N67890 (Airbus A320): Maintenance"

User: "Gate status"
Bot: "🚪 Gate Status:
     🚪 Gate A1: Available
     🚪 Gate A2: Occupied"
```

### For Security Personnel
```
User: "Security status"
Bot: "🔒 Security Status: GREEN
     📹 Active Cameras: 247
     ⚠️ Active Alerts: 0
     📋 Last Incident: None in last 24h
     All systems operational."
```

### For Admins
```
User: "Show me system users"
Bot: "👥 System Users:
     👤 admin (Admin)
     👤 john_security (Security)
     👤 jane_staff (Ground Staff)"

User: "Airport statistics"
Bot: "📊 Airport Statistics:
     ✈️ Total Flights: 245
     📅 Today: 87
     ✅ On Time: 65
     ⏰ Delayed: 12"
```

## Installation & Setup

### Prerequisites
- Node.js 14+
- MySQL database
- Existing Airport Management System setup

### Backend Setup

1. The chatbot routes are already integrated in `server.js`:
```javascript
app.use('/api/chatbot', require('./routes/chatbotRoutes'));
```

2. Ensure JWT_SECRET is configured in `.env`:
```
JWT_SECRET=your_secret_key_here
```

### Frontend Setup

1. The Chatbot component is integrated in `App.jsx`:
```javascript
import Chatbot from './components/Chatbot';
// ...
<Chatbot />
```

2. The component automatically appears for authenticated users.

## Customization

### Adding New Query Types

Edit `backend/controllers/chatbotController.js`:

```javascript
// Add new query handler
if (lowMsg.includes('your_keyword')) {
    if (!hasPermission('your_permission')) {
        return res.status(403).json({ response: "⛔ Access Denied." });
    }
    
    const [rows] = await db.query('YOUR_QUERY');
    return res.json({ response: "Your formatted response" });
}
```

### Modifying Role Permissions

Update the `RBAC_RULES` object:

```javascript
const RBAC_RULES = {
    'YourRole': {
        permissions: ['permission1', 'permission2'],
        description: 'Role description'
    }
};
```

### Styling Customization

Edit `frontend/src/components/Chatbot.css` to match your brand:

```css
.chatbot-toggle {
    background: linear-gradient(135deg, #your-color1, #your-color2);
}
```

## Security Best Practices

1. **Always validate permissions** before returning sensitive data
2. **Use parameterized queries** to prevent SQL injection
3. **Log all interactions** for audit trails
4. **Rate limit** the chatbot endpoint to prevent abuse
5. **Sanitize user input** before processing
6. **Never expose internal system details** in error messages

## Performance Optimization

- Database queries are limited (LIMIT clause) to prevent large result sets
- Responses are cached where appropriate
- Asynchronous processing for non-blocking operations
- Efficient React rendering with proper key management

## Future Enhancements

- [ ] Natural Language Processing (NLP) integration for better query understanding
- [ ] Multi-language support
- [ ] Voice input/output capabilities
- [ ] Predictive suggestions based on user role
- [ ] Integration with external AI services (OpenAI, etc.)
- [ ] Chat history persistence
- [ ] File upload support for document queries
- [ ] Advanced analytics dashboard for chatbot usage

## Troubleshooting

### Chatbot not appearing
- Verify user is authenticated
- Check browser console for errors
- Ensure Chatbot component is imported in App.jsx

### Access Denied errors
- Verify user role in database
- Check RBAC_RULES configuration
- Ensure JWT token is valid

### Database query errors
- Verify table names match your schema
- Check database connection
- Review query syntax in controller

## Support

For issues or questions:
1. Check the browser console for error messages
2. Review backend logs for detailed error information
3. Verify database connectivity and schema
4. Ensure all dependencies are installed

## License

This chatbot system is part of the Airport Management System and follows the same licensing terms.

---

**Built with ❤️ for enterprise-grade airport operations**
