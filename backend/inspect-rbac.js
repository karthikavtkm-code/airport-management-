const db = require('./config/db');

async function inspect() {
    try {
        const [users] = await db.query('SELECT id, username, role FROM users');
        const [roles] = await db.query('SELECT * FROM roles');
        const [perms] = await db.query('SELECT id, name, module FROM permissions');
        const [userRoles] = await db.query('SELECT * FROM user_roles');

        console.log('USERS:', JSON.stringify(users, null, 2));
        console.log('ROLES:', JSON.stringify(roles, null, 2));
        console.log('PERMS_SAMPLE:', JSON.stringify(perms.slice(0, 5), null, 2));
        console.log('USER_ROLES:', JSON.stringify(userRoles, null, 2));

        process.exit(0);
    } catch (e) {
        console.error(e);
        process.exit(1);
    }
}
inspect();
