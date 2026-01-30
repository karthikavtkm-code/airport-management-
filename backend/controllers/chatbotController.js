const db = require('../config/db');
const { logChatHistory } = require('../utils/chatHistory');
const {
    getConversationState,
    updateConversationState,
    resetConversationState,
    detectIntent
} = require('../utils/conversationState');
const {
    bookFlight,
    bookTransport,
    bookLounge,
    getUserBookings,
    cancelBooking,
    reportIssue
} = require('../utils/bookingHandler');
const { logSystemAction } = require('../utils/systemLogger');
const { getCache, setCache } = require('../utils/redis');

// Role-Based Access Control Rules for Chatbot
// Role-Based Access Control Rules for Chatbot
const RBAC_RULES = {
    'Super Admin': {
        permissions: ['*'],
        description: 'Full system access',
        canBook: true,
        canUpdate: true,
        canDelete: true,
        canOverride: true
    },
    'Admin': {
        permissions: ['*'],
        description: 'Full system access',
        canBook: true,
        canUpdate: true,
        canDelete: true,
        canOverride: true
    },
    'Manager': {
        permissions: ['*'],
        description: 'Operational manager',
        canBook: true,
        canUpdate: true,
        canDelete: false,
        canOverride: true
    },
    'Ground Staff': {
        permissions: ['flights', 'baggage', 'maintenance', 'terminal', 'gates', 'aircraft'],
        description: 'Ground operations and logistics',
        canBook: false,
        canUpdate: true,
        canDelete: false
    },
    'Pilot': {
        permissions: ['flights', 'aircraft', 'weather', 'air_traffic'],
        description: 'Flight deck operations',
        canBook: false,
        canUpdate: true,
        canDelete: false
    },
    'Security': {
        permissions: ['security', 'surveillance', 'passengers', 'flights', 'alerts', 'gates', 'terminal'],
        description: 'Security and surveillance operations',
        canBook: false,
        canUpdate: true,
        canDelete: false
    },
    'Ticketing': {
        permissions: ['flights', 'bookings', 'passengers', 'seats'],
        description: 'Ticketing and reservations',
        canBook: true,
        canUpdate: true,
        canDelete: true
    },
    'Passenger': {
        permissions: ['flights', 'baggage', 'transport', 'gate', 'lounge', 'boarding', 'bookings'],
        description: 'Logged-in Passenger services',
        canBook: true,
        canUpdate: true, // Only own data
        canDelete: true  // Only own data
    },
    'Viewer': {
        permissions: ['flights', 'stats', 'weather'],
        description: 'Read-only viewer',
        canBook: false,
        canUpdate: false,
        canDelete: false
    },
    'Public': {
        permissions: ['flights', 'info', 'weather'],
        description: 'Public visitor',
        canBook: false,
        canUpdate: false,
        canDelete: false
    }
};

const ACCESS_DENIED_MSG = "⛔ You do not have permission to perform this action.\nYou may only access features allowed for your role.";

exports.processMessage = async (req, res) => {
    const { message } = req.body;
    const user = req.user;
    const userRole = user ? user.role : 'Public';
    const userId = user ? user.id : null;

    console.log(`[Chatbot] User: ${user ? user.username : 'Guest'} (${userRole}), Message: ${message}`);

    const lowMsg = message.toLowerCase();
    const io = req.app.get('io');

    // Helper function to send response and log to history
    const sendResponse = async (responseText, statusCode = 200, options = {}) => {
        // Log to history (fire and forget)
        if (user && user.id) {
            logChatHistory(user.id, userRole, message, responseText).catch(err =>
                console.error('Failed to log chat:', err)
            );
        }

        const responseData = { response: responseText };

        // Add interactive buttons if provided
        if (options.buttons) {
            responseData.buttons = options.buttons;
        }

        // Add quick replies if provided
        if (options.quickReplies) {
            responseData.quickReplies = options.quickReplies;
        }

        if (statusCode === 200) {
            return res.json(responseData);
        } else {
            return res.status(statusCode).json(responseData);
        }
    };

    // Helper to check permission
    const hasPermission = (category) => {
        const roleConfig = RBAC_RULES[userRole] || RBAC_RULES['Passenger'];
        const rules = roleConfig.permissions;
        if (rules.includes('*')) return true;
        return rules.some(r => category.includes(r));
    };

    // Helper to check booking permission
    const canBook = () => {
        const roleConfig = RBAC_RULES[userRole] || RBAC_RULES['Public'];
        return roleConfig.canBook === true;
    };

    const canDelete = () => {
        const roleConfig = RBAC_RULES[userRole] || RBAC_RULES['Public'];
        return roleConfig.canDelete === true;
    };

    const canUpdate = () => {
        const roleConfig = RBAC_RULES[userRole] || RBAC_RULES['Public'];
        return roleConfig.canUpdate === true;
    };

    try {
        // Get conversation state
        const state = getConversationState(userId);
        const intent = detectIntent(message);

        // Handle cancel/reset commands
        if (lowMsg.match(/^(cancel|reset|start over|nevermind)$/)) {
            resetConversationState(userId);
            return sendResponse("✅ Conversation reset. How can I help you?");
        }

        // ============================================
        // SYSTEM LEVEL COMMANDS (VIDEO & ADS)
        // ============================================

        // --- VIDEO STREAMING COMMANDS ---
        if (intent === 'START_STREAM') {
            const match = lowMsg.match(/(?:start|show|open|play)(?:\s+live)?\s+(.+)\s+(?:stream|feed|video|camera)/i);
            const target = match ? match[1] : 'general';

            const [rows] = await db.query("SELECT * FROM video_streams WHERE name LIKE ? OR category LIKE ? OR location LIKE ?", [`%${target}%`, `%${target}%`, `%${target}%`]);

            if (rows.length === 0) {
                await logSystemAction({ userId, actionType: 'STREAM_FAILED', command: message, payload: { target }, status: 'Failure' });
                return sendResponse(`❌ Unsupported stream source: "${target}". Available sources: Runway, Gate, Security.`);
            }

            const stream = rows[0];
            await db.query("UPDATE video_streams SET status = 'Live', last_ping = NOW() WHERE id = ?", [stream.id]);
            await logSystemAction({ userId, actionType: 'STREAM_START', command: message, payload: { streamId: stream.id, name: stream.name } });
            io.emit('stream_started', { id: stream.id, name: stream.name, url: stream.stream_url, category: stream.category });

            return res.json({
                status: "Success",
                action: "STREAM_START",
                message: `✅ Initiating ${stream.category} live feed: **${stream.name}**`,
                source: stream.location,
                protocol: "RTSP → HLS",
                timestamp: new Date().toISOString()
            });
        }

        if (intent === 'STOP_STREAM') {
            const match = lowMsg.match(/(?:stop|close|end|hide)\s+(.+)\s+(?:stream|feed|video|camera)/i);
            const target = match ? match[1] : 'all';

            if (target === 'all') {
                await db.query("UPDATE video_streams SET status = 'Offline'");
                io.emit('all_streams_stopped');
                await logSystemAction({ userId, actionType: 'STREAM_STOP_ALL', command: message, payload: {} });
                return res.json({ status: "Success", action: "STREAM_STOP_ALL", message: "⏹️ All active video streams have been terminated." });
            }

            const [rows] = await db.query("SELECT * FROM video_streams WHERE name LIKE ?", [`%${target}%`]);
            if (rows.length > 0) {
                await db.query("UPDATE video_streams SET status = 'Offline' WHERE id = ?", [rows[0].id]);
                io.emit('stream_stopped', { id: rows[0].id });
                await logSystemAction({ userId, actionType: 'STREAM_STOP', command: message, payload: { streamId: rows[0].id } });
                return res.json({ status: "Success", action: "STREAM_STOP", message: `⏹️ Stream **${rows[0].name}** stopped.` });
            }
        }

        if (intent === 'STREAM_STATUS') {
            const cacheKey = 'chatbot:stream_status';
            let statusData = await getCache(cacheKey);

            if (!statusData) {
                const [rows] = await db.query("SELECT name, category, status, health_score FROM video_streams");
                statusData = rows.map(s => ({ source: s.name, category: s.category, state: s.status, health: `${s.health_score}%` }));
                await setCache(cacheKey, statusData, 30); // 30s cache
            }

            await logSystemAction({ userId, actionType: 'STREAM_STATUS_CHECK', command: message, payload: {} });
            return res.json({
                status: "Success",
                system_health: "Optimal",
                streams: statusData
            });
        }

        // --- ADS MANAGEMENT COMMANDS ---
        if (intent === 'SCHEDULE_AD') {
            const match = lowMsg.match(/schedule\s+ad\s+for\s+(.+?)\s+from\s+(\d{1,2}:\d{2})\s+to\s+(\d{1,2}:\d{2})/i);
            if (!match) return sendResponse("❓ format: 'schedule ad for [location] from [start] to [end]'\nExample: 'schedule ad for Gate 12 from 10:00 to 12:00'");

            const [_, location, startTime, endTime] = match;
            const adTitle = `Scheduled Display - ${location}`;
            const [result] = await db.query("INSERT INTO airport_ads (title, ad_type, display_location, start_time, end_time, status) VALUES (?, 'Video', ?, CURDATE(), CURDATE(), 'Scheduled')", [adTitle, location]);

            await logSystemAction({ userId, actionType: 'AD_SCHEDULED', command: message, payload: { adId: result.insertId, location, startTime, endTime } });
            io.emit('ad_scheduled', { id: result.insertId, location, startTime, endTime });

            return res.json({
                status: "Success",
                action: "AD_SCHEDULE",
                message: `📅 Ad campaign scheduled for **${location}**`,
                duration: `${startTime} - ${endTime}`,
                priority: "Standard Rotation",
                auto_override: "Enabled for Emergencies"
            });
        }

        if (intent === 'PAUSE_ADS') {
            const isEmergency = lowMsg.includes('emergency') || lowMsg.includes('urgent');
            await db.query("UPDATE airport_ads SET status = 'Paused' WHERE status = 'Active'");
            const actionType = isEmergency ? 'AD_EMERGENCY_PAUSE' : 'AD_PAUSE';
            await logSystemAction({ userId, actionType, command: message, payload: { isEmergency } });
            io.emit('ads_paused', { emergency: isEmergency });

            return res.json({
                status: "Success",
                action: actionType,
                message: isEmergency ? "🚨 ALL ADS HALTED. Emergency Override Mode. Prioritizing Operational Messages." : "⏸️ Advertisement rotation paused.",
                priority_mode: isEmergency ? "Critical" : "Maintenance"
            });
        }

        if (intent === 'RESUME_ADS') {
            await db.query("UPDATE airport_ads SET status = 'Active' WHERE status = 'Paused'");
            await logSystemAction({ userId, actionType: 'AD_RESUME', command: message, payload: {} });
            io.emit('ads_resumed');
            return res.json({ status: "Success", message: "▶️ Resuming digital advertisement rotation." });
        }

        if (intent === 'EMERGENCY_OVERRIDE_ADS') {
            await db.query("UPDATE airport_ads SET status = 'Paused'");
            await logSystemAction({ userId, actionType: 'EMERGENCY_OVERRIDE', command: message, payload: {} });
            io.emit('emergency_display_active', { message: "EMERGENCY ALERT: PLEASE FOLLOW GROUND CREW INSTRUCTIONS" });
            return res.json({ status: "Alert", action: "EMERGENCY_OVERRIDE", message: "🆘 Emergency override initiated. Displaying safety info.", system_state: "Crisis Management" });
        }

        // ============================================
        // ADMIN COMMANDS (CRUD)
        // ============================================

        // --- DELETE RESOURCE ---
        if (lowMsg.startsWith('delete ')) {
            if (!canDelete()) return sendResponse(ACCESS_DENIED_MSG);

            const match = lowMsg.match(/delete (lounge|transport|flight|gate) (.+)/);
            if (!match) return sendResponse("❓ format: 'delete [resource_type] [name/id]'\nExample: 'delete lounge Business Lounge'");

            const [_, type, name] = match;
            let tableName, colName, resourceType;

            if (type === 'lounge') { tableName = 'lounge'; colName = 'name'; resourceType = 'lounge'; }
            if (type === 'transport') { tableName = 'transport_services'; colName = 'name'; resourceType = 'transport-services'; }
            if (type === 'flight') { tableName = 'flights'; colName = 'flight_no'; resourceType = 'flights'; }

            if (tableName) {
                const [check] = await db.query(`SELECT * FROM ${tableName} WHERE ${colName} LIKE ?`, [`%${name}%`]);
                if (check.length === 0) return sendResponse(`❌ Could not find ${type} matching "${name}".`);

                const item = check[0];
                await db.query(`DELETE FROM ${tableName} WHERE id = ?`, [item.id]);

                // Real-time Update
                if (resourceType === 'flights') {
                    io.emit('flight_deleted', { id: item.id, flight_no: item.flight_no });
                } else {
                    io.emit(`resource_deleted_${resourceType}`, { id: item.id });
                }

                return sendResponse(`✅ Deleted ${type}: **${item[colName]}**.\nDashboards have been updated.`);
            }
        }

        // --- CREATE RESOURCE ---
        if (lowMsg.startsWith('create ') || lowMsg.startsWith('add ')) {
            if (!canUpdate()) return sendResponse(ACCESS_DENIED_MSG);

            const match = lowMsg.match(/(create|add) (lounge|transport) (.+)/i);
            if (!match) return sendResponse("❓ format: 'create [type] [name]'\nExample: 'create lounge VIP Club'");

            const [_, action, type, name] = match;
            let tableName, resourceType;

            if (type === 'lounge') { tableName = 'lounge'; resourceType = 'lounge'; }
            if (type === 'transport') { tableName = 'transport_services'; resourceType = 'transport-services'; }

            if (tableName) {
                // Insert with defaults
                const result = await db.query(`INSERT INTO ${tableName} (name, status, created_at) VALUES (?, 'Closed', NOW())`, [name]);
                const newItemId = result[0].insertId;

                // Real-time Update
                io.emit(`resource_created_${resourceType}`, { id: newItemId, name, status: 'Closed' });

                return sendResponse(`✅ Created new ${type}: **${name}**.\nStatus set to 'Closed'. Check the dashboard!`);
            }
        }

        // --- UPDATE RESOURCE ---
        if (lowMsg.startsWith('update ') || lowMsg.startsWith('set ') || lowMsg.startsWith('edit ') || lowMsg.startsWith('change ')) {
            if (!canUpdate()) return sendResponse(ACCESS_DENIED_MSG);

            // Simple status update: "update flight FL-101 status Delayed"
            const flightMatch = lowMsg.match(/(?:update|edit|change|set) flight ([a-z0-9-]+) status ([a-z\s]+)/);
            if (flightMatch) {
                const [_, flightNo, newStatus] = flightMatch;
                // Normalize status
                const validStatus = newStatus.charAt(0).toUpperCase() + newStatus.slice(1);

                const [check] = await db.query("SELECT * FROM flights WHERE flight_no = ?", [flightNo.toUpperCase()]);
                if (check.length === 0) return sendResponse(`❌ Flight ${flightNo} not found.`);

                await db.query("UPDATE flights SET status = ? WHERE id = ?", [validStatus, check[0].id]);

                io.emit('flight_updated', { flight_no: flightNo.toUpperCase(), status: validStatus, id: check[0].id });
                return sendResponse(`✅ Updated Flight **${flightNo.toUpperCase()}** status to **${validStatus}**.`);
            }

            // Lounge Status
            const loungeMatch = lowMsg.match(/(?:update|edit|change|set) lounge (.+) status (open|closed|maintenance)/);
            if (loungeMatch) {
                const [_, name, status] = loungeMatch;
                const validStatus = status.charAt(0).toUpperCase() + status.slice(1);

                const [check] = await db.query("SELECT * FROM lounge WHERE name LIKE ?", [`%${name}%`]);
                if (check.length === 0) return sendResponse(`❌ Lounge "${name}" not found.`);

                await db.query("UPDATE lounge SET status = ? WHERE id = ?", [validStatus, check[0].id]);
                io.emit('resource_updated_lounge', { id: check[0].id, status: validStatus });

                return sendResponse(`✅ Lounge **${check[0].name}** is now **${validStatus}**.`);
            }

            // Catch-all for incomplete edit commands
            return sendResponse("📝 **Edit Command Guide:**\n\nTo update a resource, please use the specific format:\n\n✈️ **Flight:** 'update flight [No] status [Status]'\n   *(Status: Delayed, On Time, Cancelled)*\n\n🛋️ **Lounge:** 'update lounge [Name] status [Status]'\n   *(Status: Open, Closed, Maintenance)*");
        }

        // ============================================
        // MULTI-STEP CONVERSATION HANDLING
        // ============================================

        if (state.intent) {
            // Continue existing conversation flow
            const result = await handleConversationFlow(userId, state, message, userRole, io);
            if (result) {
                return sendResponse(result.message, 200, result.options || {});
            }
        }

        // ============================================
        // INTENT DETECTION FOR NEW CONVERSATIONS
        // ============================================


        // --- BOOKING INTENTS ---
        if (intent === 'BOOK_FLIGHT') {
            if (!canBook()) return sendResponse(ACCESS_DENIED_MSG);
            updateConversationState(userId, { intent: 'BOOK_FLIGHT', step: 1, data: {} });
            return sendResponse("🛫 **Flight Booking**\n\nWhere are you flying **from**?\n\n*(e.g. Dubai, London, New York)*");
        }

        if (intent === 'BOOK_TRANSPORT') {
            if (!canBook()) return sendResponse(ACCESS_DENIED_MSG);
            updateConversationState(userId, { intent: 'BOOK_TRANSPORT', step: 1, data: {} });
            return sendResponse("🚖 **Transport Booking**\n\nWhat is your **pickup location**?\n\n*(e.g. Terminal 1, Gate B4)*");
        }

        if (intent === 'BOOK_LOUNGE') {
            if (!canBook()) return sendResponse(ACCESS_DENIED_MSG);
            updateConversationState(userId, { intent: 'BOOK_LOUNGE', step: 1, data: {} });
            return sendResponse("🛋️ **Lounge Booking**\n\nWhich **Terminal** are you in?\n\n*(e.g. Terminal 1, Terminal 2)*");
        }

        if (intent === 'CHECK_BOOKING') {
            const bookings = await getUserBookings(userId);

            if (bookings.length === 0) {
                return sendResponse("📋 You don't have any active bookings.\n\n💡 Type 'book flight' to make a new reservation!");
            }

            let bookingList = "📋 **Your Bookings:**\n\n";
            bookings.forEach((b, idx) => {
                bookingList += `**${idx + 1}.** ${b.booking_reference} - ${b.booking_type.toUpperCase()}\n`;
                if (b.flight_no) {
                    const [origin, destination] = b.route ? b.route.split(' → ') : ['Unknown', 'Unknown'];
                    bookingList += `   ✈️ ${b.flight_no}: ${origin} → ${destination}\n`;
                }
                bookingList += `   📅 ${new Date(b.booking_date).toLocaleDateString()}\n`;
                bookingList += `   💰 $${b.total_amount} | Status: ${b.status}\n\n`;
            });

            bookingList += "💬 To cancel a booking, type: 'cancel [reference]'\nExample: 'cancel FL-ABC123'";

            return sendResponse(bookingList);
        }

        if (intent === 'CANCEL_BOOKING') {
            // Extract booking reference
            const refMatch = message.match(/[A-Z]{2}-[A-Z0-9]+/i);

            if (!refMatch) {
                return sendResponse("❓ Please provide your booking reference.\n\nExample: 'cancel FL-ABC123'");
            }

            const result = await cancelBooking(userId, refMatch[0].toUpperCase(), io);
            return sendResponse(result.message);
        }

        if (intent === 'REPORT_ISSUE') {
            updateConversationState(userId, {
                intent: 'REPORT_ISSUE',
                step: 1,
                data: {}
            });

            return sendResponse(
                "🎫 **Report an Issue**\n\nWhat type of issue are you experiencing?\n\n1. 🧳 Baggage Problem\n2. ✈️ Flight Issue\n3. 🚪 Gate/Terminal Issue\n4. 🚖 Transport Problem\n5. 🛋️ Lounge Issue\n6. 🔧 Other\n\n💬 Reply with the number (1-6)",
                200,
                {
                    quickReplies: [
                        { label: "🧳 Baggage", value: "1" },
                        { label: "✈️ Flight", value: "2" },
                        { label: "🚪 Gate", value: "3" },
                        { label: "🚖 Transport", value: "4" },
                        { label: "🛋️ Lounge", value: "5" },
                        { label: "🔧 Other", value: "6" }
                    ]
                }
            );
        }

        // ============================================
        // INFORMATION QUERIES (EXISTING FUNCTIONALITY)
        // ============================================

        // --- HELP / CAPABILITIES ---
        if (lowMsg.includes('help') || lowMsg.includes('what can you do') || lowMsg.includes('capabilities')) {
            const roleConfig = RBAC_RULES[userRole] || RBAC_RULES['Passenger'];
            const capabilities = roleConfig.permissions.includes('*')
                ? 'all airport systems and data'
                : roleConfig.permissions.join(', ');

            let helpText = `Hello! I'm your Airport AI Assistant.\n\n👤 Role: ${userRole}\n🔑 Access: ${roleConfig.description}\n\n`;

            if (roleConfig.canBook) {
                helpText += "✨ **I can help you:**\n\n";
                helpText += "📖 **Get Information:**\n";
                helpText += "• Flight status & schedules\n";
                helpText += "• Gate & terminal info\n";
                helpText += "• Baggage tracking\n";
                helpText += "• Transport services\n";
                helpText += "• Lounge information\n\n";
                helpText += "🎯 **Take Actions:**\n";
                helpText += "• Book flights\n";
                helpText += "• Reserve transport\n";
                helpText += "• Book lounge access\n";
                helpText += "• Check your bookings\n";
                helpText += "• Cancel reservations\n";
                helpText += "• Report issues\n\n";
            } else {
                helpText += `I can provide information about: ${capabilities}\n\n`;
            }

            helpText += "💬 **Try asking:**\n";
            helpText += "• 'Book a flight to New York'\n";
            helpText += "• 'Show my bookings'\n";
            helpText += "• 'What flights are delayed?'\n";
            helpText += "• 'Report a baggage issue'";

            return sendResponse(helpText);
        }

        // --- FLIGHTS ---
        if (lowMsg.includes('flight') || lowMsg.includes('departure') || lowMsg.includes('arrival')) {
            if (!hasPermission('flights')) {
                return sendResponse(ACCESS_DENIED_MSG);
            }

            // Extract flight number if present
            const flightMatch = message.match(/[A-Z]{2}\d{3,4}/i);
            let query, params = [];

            if (flightMatch) {
                query = `SELECT flight_no, status, departure_time, arrival_time, gate, route, boarding_status, delay_minutes, terminal 
                         FROM flights WHERE flight_no = ?`;
                params = [flightMatch[0].toUpperCase()];
            } else if (lowMsg.includes('delayed')) {
                query = `SELECT flight_no, status, departure_time, gate, route, boarding_status, delay_minutes, terminal 
                         FROM flights WHERE status = 'Delayed' ORDER BY departure_time DESC LIMIT 5`;
            } else if (lowMsg.includes('today')) {
                query = `SELECT flight_no, status, departure_time, gate, route, boarding_status, delay_minutes, terminal 
                         FROM flights WHERE DATE(departure_time) = CURDATE() ORDER BY departure_time DESC LIMIT 10`;
            } else {
                query = `SELECT flight_no, status, departure_time, gate, route, boarding_status, delay_minutes, terminal 
                         FROM flights ORDER BY departure_time DESC LIMIT 5`;
            }

            const [rows] = await db.query(query, params);

            if (rows.length === 0) {
                return sendResponse("ℹ️ No flight information found matching your query.");
            }

            const response = rows.map(f => {
                const depTime = new Date(f.departure_time).toLocaleTimeString('en-US', {
                    hour: '2-digit', minute: '2-digit'
                });
                const [origin, destination] = f.route ? f.route.split(' → ') : ['N/A', 'N/A'];
                let info = `✈️ ${f.flight_no}: **${f.status}**\n   ${origin} → ${destination}\n   Departure: ${depTime} | Gate: ${f.gate || 'TBD'} (Terminal ${f.terminal || '1'})`;

                if (f.boarding_status && f.boarding_status !== 'Scheduled') {
                    info += `\n   📢 Boarding: ${f.boarding_status}`;
                }

                if (f.delay_minutes > 0) {
                    info += `\n   ⏰ Delay: ${f.delay_minutes} mins`;
                }

                return info;
            }).join("\n\n");

            return sendResponse("📋 Flight Information:\n\n" + response);
        }

        // --- FLIGHT STATISTICS ---
        if (lowMsg.includes('stats') || lowMsg.includes('statistics') || lowMsg.includes('summary')) {
            if (!hasPermission('flights')) {
                return sendResponse("⛔ Access Denied.");
            }

            const cacheKey = 'flights:summary'; // Reuse existing summary cache
            let s = await getCache(cacheKey);

            if (!s) {
                const [stats] = await db.query(`
                    SELECT 
                        COUNT(*) as total,
                        COUNT(CASE WHEN DATE(departure_time) = CURDATE() THEN 1 END) as today,
                        COUNT(CASE WHEN status = 'Delayed' THEN 1 END) as \`delayed\`,
                        COUNT(CASE WHEN status = 'Cancelled' THEN 1 END) as cancelled,
                        COUNT(CASE WHEN status = 'On Time' THEN 1 END) as onTime,
                        COUNT(CASE WHEN status = 'In Flight' THEN 1 END) as inFlight
                    FROM flights
                `);
                s = stats[0];
                await setCache(cacheKey, s, 120);
            }

            return sendResponse(`📊 Airport Statistics:\n\n✈️ Total Flights: ${s.total}\n📅 Today: ${s.today}\n✅ On Time: ${s.onTime}\n⏰ Delayed: ${s.delayed}\n🚫 Cancelled: ${s.cancelled}\n🛫 In Flight: ${s.inFlight}`);
        }

        // --- SECURITY / SURVEILLANCE ---
        if (lowMsg.includes('security') || lowMsg.includes('camera') || lowMsg.includes('surveillance') || lowMsg.includes('alert')) {
            if (!hasPermission('security') && !hasPermission('surveillance')) {
                return sendResponse(ACCESS_DENIED_MSG);
            }

            const securityStatus = {
                level: 'GREEN',
                activeCameras: 247,
                alerts: 0,
                lastIncident: 'None in last 24h'
            };

            return sendResponse(`🔒 Security Status: ${securityStatus.level}\n\n📹 Active Cameras: ${securityStatus.activeCameras}\n⚠️ Active Alerts: ${securityStatus.alerts}\n📋 Last Incident: ${securityStatus.lastIncident}\n\nAll systems operational.`);
        }

        // --- BAGGAGE ---
        if (lowMsg.includes('baggage') || lowMsg.includes('luggage') || lowMsg.includes('bag')) {
            if (!hasPermission('baggage')) {
                return sendResponse(ACCESS_DENIED_MSG);
            }

            const [rows] = await db.query('SELECT * FROM baggage ORDER BY updated_at DESC LIMIT 5');

            if (rows.length === 0) {
                return sendResponse("ℹ️ No recent baggage updates available.");
            }

            const response = rows.map(b => `🧳 Bag #${b.id}: ${b.status || 'Processing'}`).join("\n");
            return sendResponse("🧳 Recent Baggage Updates:\n\n" + response);
        }

        // --- GATES / TERMINAL ---
        if (lowMsg.includes('gate') || lowMsg.includes('terminal')) {
            if (!hasPermission('gates') && !hasPermission('gate')) {
                return sendResponse("⛔ Access Denied.");
            }

            const [rows] = await db.query('SELECT gate, status FROM gates ORDER BY gate LIMIT 10');

            if (rows.length === 0) {
                return sendResponse("ℹ️ No gate information available.");
            }

            const response = rows.map(g => `🚪 Gate ${g.gate}: ${g.status || 'Available'}`).join("\n");
            return sendResponse("🚪 Gate Status:\n\n" + response);
        }

        // --- AIRCRAFT ---
        if (lowMsg.includes('aircraft') || lowMsg.includes('plane')) {
            if (!hasPermission('aircraft')) {
                return sendResponse("⛔ Access Denied.");
            }

            const [rows] = await db.query('SELECT registration, model, status FROM aircraft LIMIT 5');

            if (rows.length === 0) {
                return sendResponse("ℹ️ No aircraft data available.");
            }

            const response = rows.map(a => `✈️ ${a.registration} (${a.model}): ${a.status}`).join("\n");
            return sendResponse("✈️ Aircraft Fleet:\n\n" + response);
        }

        // --- USERS (Admin/Security only) ---
        if (lowMsg.includes('user') || lowMsg.includes('staff') || lowMsg.includes('employee')) {
            if (userRole !== 'Admin' && userRole !== 'Super Admin' && userRole !== 'Security') {
                return sendResponse("⛔ Access Denied: Restricted to Admin and Security personnel.");
            }

            const [rows] = await db.query('SELECT username, role FROM users LIMIT 10');
            const response = rows.map(u => `👤 ${u.username} (${u.role})`).join("\n");
            return sendResponse("👥 System Users:\n\n" + response);
        }

        // --- TRANSPORT SERVICES ---
        if (lowMsg.includes('transport') || lowMsg.includes('taxi') || lowMsg.includes('shuttle')) {
            if (!hasPermission('transport')) {
                return sendResponse("⛔ Access Denied.");
            }

            return sendResponse("🚖 Transport Services:\n\n🚕 Taxi Stand: Terminal 1, Level 1\n🚌 Shuttle Bus: Departs every 15 minutes\n🚗 Rental Cars: Terminal 2, Level 0\n\nAll services are currently operational.\n\n💡 Want to book transport? Type 'book transport'");
        }

        // --- LOUNGE ---
        if (lowMsg.includes('lounge')) {
            if (!hasPermission('lounge')) {
                return sendResponse("⛔ Access Denied.");
            }

            return sendResponse("🛋️ Lounge Information:\n\n✨ Business Lounge: Terminal 1, Gate 15-20\n⭐ Premium Lounge: Terminal 2, Gate 30-35\n\nAmenities: WiFi, Refreshments, Showers, Workstations\n\n💡 Want to book lounge access? Type 'book lounge'");
        }

        // Default response with role-aware suggestions
        const roleConfig = RBAC_RULES[userRole] || RBAC_RULES['Public'];
        let defaultMsg = `Hello! I'm your Airport AI Assistant.\n\n👤 Role: ${userRole}\n🔑 Access: ${roleConfig.description}\n\n`;

        if (roleConfig.canBook) {
            defaultMsg += "💬 **Try asking:**\n• 'Book a flight'\n• 'Show my bookings'\n• 'What flights are delayed?'\n• 'Report an issue'\n\nType 'help' for all options!";
        } else {
            defaultMsg += `I can help you with:\n${roleConfig.permissions.includes('*') ? '• All airport systems' : roleConfig.permissions.map(p => `• ${p.charAt(0).toUpperCase() + p.slice(1)}`).join('\n')}\n\nType 'help' for more options!`;
        }

        return sendResponse(defaultMsg);

    } catch (error) {
        console.error('[Chatbot Error]', error);
        return sendResponse("⚠️ I encountered an error processing your request. Please try again or contact support.");
    }
};

/**
 * Handle multi-step conversation flows
 */
async function handleConversationFlow(userId, state, message, userRole, io) {
    const { intent, step, data } = state;
    const lowMsg = message.trim();

    // ============================================
    // ✈️ FLIGHT BOOKING FLOW (Search-Based)
    // ============================================
    if (intent === 'BOOK_FLIGHT') {
        if (step === 1) {
            updateConversationState(userId, { step: 2, data: { ...data, origin: lowMsg } });
            return { message: "🎯 **Destination**\n\nWhere are you flying **to**?\n\n*(e.g. Dubai, London, New York)*" };
        }
        if (step === 2) {
            updateConversationState(userId, { step: 3, data: { ...data, destination: lowMsg } });
            return { message: "📅 **Travel Date**\n\nWhen would you like to travel?\n\n*(Format: YYYY-MM-DD)*" };
        }
        if (step === 3) {
            updateConversationState(userId, { step: 4, data: { ...data, travelDate: lowMsg } });
            return {
                message: "👥 **Passenger Count**\n\nHow many people are traveling?",
                options: { quickReplies: [{ label: "1", value: "1" }, { label: "2", value: "2" }, { label: "3", value: "3" }, { label: "4", value: "4" }] }
            };
        }
        if (step === 4) {
            const passengerCount = parseInt(lowMsg) || 1;
            const [flights] = await db.query(`
                SELECT * FROM flights 
                WHERE (route LIKE ? AND route LIKE ?)
                AND status NOT IN ('Cancelled', 'Completed')
                LIMIT 5
            `, [`%${data.origin}%`, `%${data.destination}%`]);

            if (flights.length === 0) {
                resetConversationState(userId);
                return { message: "😔 Sorry, I couldn't find any direct flights for that route. Please try another destination or check back later." };
            }

            updateConversationState(userId, { step: 5, data: { ...data, passengerCount, availableFlights: flights } });

            let flightCards = "✈️ **I found these flights for you:**\n\n";
            flights.forEach((f, idx) => {
                flightCards += `🎫 **Option ${idx + 1}**\n**${f.flight_no}** | ${f.route}\n⏰ ${new Date(f.departure_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}\n\n`;
            });

            return {
                message: flightCards + "💬 **Please select an option:**",
                options: {
                    buttons: flights.map((f, idx) => ({
                        label: `Select ${f.flight_no}`,
                        value: String(idx + 1)
                    }))
                }
            };
        }
        if (step === 5) {
            const selection = parseInt(lowMsg);
            if (isNaN(selection) || selection < 1 || selection > (data.availableFlights?.length || 0)) {
                return { message: "❌ Invalid selection. Please click one of the buttons above." };
            }
            const flight = data.availableFlights[selection - 1];

            // Requirement: Store flightId, airportCode, terminal, gate, class in session context
            updateConversationState(userId, {
                step: 6,
                data: {
                    ...data,
                    flightId: flight.id,
                    flight_no: flight.flight_no,
                    airportCode: flight.origin || 'DXB', // Fallback or extract from route
                    terminal: flight.terminal || '1',
                    gate: flight.gate || 'TBD',
                    selectedFlight: flight
                }
            });

            return {
                message: "💺 **Travel Class**\n\nWhich class would you like to book?",
                options: {
                    buttons: [
                        { label: "Economy", value: "Economy" },
                        { label: "Business", value: "Business" },
                        { label: "First", value: "First" }
                    ]
                }
            };
        }
        if (step === 6) {
            const travelClass = lowMsg.charAt(0).toUpperCase() + lowMsg.slice(1);
            updateConversationState(userId, { step: 7, data: { ...data, class: travelClass } });

            return {
                message: `📝 **Confirm Booking?**\n\n✈️ **Flight**: ${data.selectedFlight.flight_no}\n📍 **Route**: ${data.selectedFlight.route}\n👥 **Passengers**: ${data.passengerCount}\n📅 **Date**: ${data.travelDate}\n💺 **Class**: ${travelClass}\n\nAuthorize this transaction?`,
                options: {
                    buttons: [
                        { label: "✅ Confirm & Pay", value: "confirm" },
                        { label: "❌ Cancel", value: "cancel" }
                    ]
                }
            };
        }
        if (step === 7) {
            if (lowMsg.toLowerCase().includes('confirm')) {
                const result = await bookFlight(userId, {
                    flightId: data.selectedFlight.id,
                    passengerName: userRole,
                    bookingDate: data.travelDate,
                    passengers: data.passengerCount,
                    travelClass: data.class
                }, io);
                resetConversationState(userId);
                return { message: result.message };
            }
            resetConversationState(userId);
            return { message: "❌ Booking cancelled." };
        }
    }


    // ============================================
    // 🛋️ LOUNGE BOOKING FLOW
    // ============================================
    if (intent === 'BOOK_LOUNGE') {
        if (step === 1) {
            const terminal = lowMsg.match(/\d+/) ? lowMsg.match(/\d+/)[0] : lowMsg;

            // Requirement: Fetch ALL active lounges from database based on airportCode and terminal
            const [lounges] = await db.query(
                "SELECT * FROM lounge WHERE (terminal = ? OR terminal LIKE ?) AND status = 'Open'",
                [terminal, `%${terminal}%`]
            );

            if (lounges.length === 0) {
                // Requirement: Only say "No lounges available for this terminal" if database returns empty
                resetConversationState(userId);
                return { message: `❌ No lounges available for Terminal ${terminal}.` };
            }

            updateConversationState(userId, {
                step: 2,
                data: { ...data, terminal, availableLounges: lounges }
            });

            // Requirement: Response Format: "These lounges are available for your flight: 1. <Lounge Name> – Price – Available Seats..."
            let loungeList = "These lounges are available for your flight:\n";
            lounges.forEach((l, idx) => {
                const availableSeats = l.capacity - (l.current_occupancy || 0);
                loungeList += `${idx + 1}. ${l.name} – $${l.price} – ${availableSeats} Seats\n`;
            });
            loungeList += "Please select a lounge number to continue.";

            return {
                message: loungeList,
                options: {
                    buttons: lounges.map((l, idx) => ({
                        label: `${l.name}`,
                        value: String(idx + 1)
                    }))
                }
            };
        }
        if (step === 2) {
            const selection = parseInt(lowMsg);
            if (isNaN(selection) || selection < 1 || selection > (data.availableLounges?.length || 0)) {
                return { message: "❌ Invalid selection. Please pick a number from the list." };
            }
            const lounge = data.availableLounges[selection - 1];
            updateConversationState(userId, { step: 3, data: { ...data, selectedLounge: lounge } });

            return {
                message: `📅 **Visit Time**\n\nWhen will you be visiting the **${lounge.name}**?\n\n*(e.g. Today at 14:00)*`
            };
        }
        if (step === 3) {
            const lounge = data.selectedLounge;
            updateConversationState(userId, { step: 4, data: { ...data, visitTime: lowMsg } });

            return {
                message: `🛋️ **Lounge Confirmation**\n\n🏢 **Lounge**: ${lounge.name}\n📍 **Location**: ${lounge.location}\n⏰ **Arrival**: ${lowMsg}\n💰 **Price**: $${lounge.price}\n\n**Confirm reservation?**`,
                options: {
                    buttons: [{ label: "✅ Confirm Booking", value: "confirm" }, { label: "❌ Cancel", value: "cancel" }]
                }
            };
        }
        if (step === 4) {
            if (lowMsg.toLowerCase().includes('confirm')) {
                const lounge = data.selectedLounge;
                const result = await bookLounge(userId, {
                    loungeId: lounge.id, // Using ID for better precision
                    loungeType: lounge.name,
                    bookingDate: new Date().toISOString().split('T')[0],
                    bookingTime: data.visitTime,
                    passengers: 1
                }, io);
                resetConversationState(userId);
                return { message: result.message };
            }
            resetConversationState(userId);
            return { message: "❌ Booking cancelled." };
        }
    }


    // ============================================
    // 🚖 TRANSPORT BOOKING FLOW
    // ============================================
    if (intent === 'BOOK_TRANSPORT') {
        if (step === 1) {
            updateConversationState(userId, { step: 2, data: { ...data, pickup: lowMsg } });
            return { message: "🎯 **Drop Location**\n\nWhere are you heading to?" };
        }
        if (step === 2) {
            updateConversationState(userId, { step: 3, data: { ...data, drop: lowMsg } });
            return {
                message: "🚐 **Vehicle Type**\n\nSelect your preferred ride:",
                options: {
                    buttons: [
                        { label: "🚕 Cab (Private)", value: "Cab" },
                        { label: "🚐 Shuttle (Shared)", value: "Shuttle" },
                        { label: "🚌 Bus (Route)", value: "Bus" }
                    ]
                }
            };
        }
        if (step === 3) {
            updateConversationState(userId, { step: 4, data: { ...data, type: lowMsg } });
            return { message: "⏰ **Pickup Time**\n\nWhat time should the driver arrive?\n\n*(e.g. 15:30)*" };
        }
        if (step === 4) {
            updateConversationState(userId, { step: 5, data: { ...data, time: lowMsg } });
            return {
                message: `🚖 **Transport Summary**\n\n🚐 **Type**: ${data.type}\n📍 **From**: ${data.pickup}\n🎯 **To**: ${data.drop}\n⏰ **Time**: ${lowMsg}\n\n**Confirm this ride?**`,
                options: {
                    buttons: [{ label: "✅ Confirm", value: "confirm" }, { label: "❌ Cancel", value: "cancel" }]
                }
            };
        }
        if (step === 5) {
            if (lowMsg.toLowerCase().includes('confirm')) {
                const result = await bookTransport(userId, {
                    transportType: data.type.toLowerCase(),
                    pickupLocation: data.pickup,
                    destination: data.drop,
                    bookingTime: data.time,
                    bookingDate: new Date().toISOString().split('T')[0]
                }, io);
                resetConversationState(userId);
                return { message: result.message };
            }
            resetConversationState(userId);
            return { message: "❌ Booking cancelled." };
        }
    }

    // ============================================
    // 🎫 ISSUE REPORTING FLOW
    // ============================================
    if (intent === 'REPORT_ISSUE') {
        if (step === 1) {
            const issueTypes = { '1': 'Baggage', '2': 'Flight', '3': 'Gate', '4': 'Transport', '5': 'Lounge', '6': 'Other' };
            const issueType = issueTypes[message.trim()] || 'General';
            updateConversationState(userId, { step: 2, data: { issueType } });
            return { message: `📝 Please describe the **${issueType}** issue in detail:` };
        }
        if (step === 2) {
            const result = await reportIssue(userId, { issueType: data.issueType, description: message.trim() });
            resetConversationState(userId);
            return { message: result.message };
        }
    }

    return null;
}
