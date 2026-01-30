const db = require('./config/db');

const CORE_HUBS = ['Airport', 'Operations', 'Ground Operations', 'Passenger Services', 'Safety & Security', 'Reports & Monitoring', 'Administration'];

async function grantCorePermissions() {
    try {
        console.log('🚀 Granting core Hub permissions to target roles...');

        // 1. Ensure 'View Airport' and other hub permissions exist
        for (const hub of CORE_HUBS) {
            await db.query(
                "INSERT IGNORE INTO permissions (name, module, description) VALUES (?, ?, ?)",
                [`View ${hub}`, hub, `Structural view permission for ${hub}`]
            );
        }

        // 2. Grant 'View Airport' to EVERY Active role
        const [roles] = await db.query("SELECT id, name FROM roles WHERE status = 'Active'");
        const [viewAirportPerm] = await db.query("SELECT id FROM permissions WHERE name = 'View Airport'");

        if (viewAirportPerm.length > 0) {
            const permId = viewAirportPerm[0].id;
            for (const role of roles) {
                await db.query("INSERT IGNORE INTO role_permissions (role_id, permission_id, allowed) VALUES (?, ?, true)", [role.id, permId]);
            }
        }

        // 3. Specific Hub Grants (Container Visibility)
        const roleGrants = {
            'Pilot': ['Operations'],
            'Ground Staff': ['Ground Operations'],
            'Security Staff': ['Safety & Security'],
            'Ticketing': ['Passenger Services'],
            'Passengers': ['Passenger Services'],
            'Viewer': CORE_HUBS,
            'Manager': CORE_HUBS,
            'Super Admin': CORE_HUBS
        };

        for (const [roleName, hubs] of Object.entries(roleGrants)) {
            const [roleRows] = await db.query("SELECT id FROM roles WHERE name = ?", [roleName]);
            if (roleRows.length === 0) continue;
            const roleId = roleRows[0].id;

            for (const hub of hubs) {
                const [perm] = await db.query("SELECT id FROM permissions WHERE name = ?", [`View ${hub}`]);
                if (perm.length > 0) {
                    await db.query("INSERT IGNORE INTO role_permissions (role_id, permission_id, allowed) VALUES (?, ?, true)", [roleId, perm[0].id]);
                }
            }
        }

        console.log('✅ Core permissions granted! Everyone can now see the Airport tree structure.');
        process.exit(0);
    } catch (error) {
        console.error('❌ Grant failed:', error);
        process.exit(1);
    }
}

grantCorePermissions();
