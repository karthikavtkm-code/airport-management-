const db = require('../config/db');
const { getCache, setCache } = require('../utils/redis');

/**
 * RBAC Middleware
 * @param {string} module - The module name (must match database 'module' field)
 * @param {string} action - The action required (View, Create, Edit, Delete)
 */
const checkPermission = (module, action) => {
    return async (req, res, next) => {
        try {
            const user = req.user;
            if (!user) return res.status(401).json({ message: 'Unauthorized' });

            // Super Admin local bypass
            if (user.role === 'Super Admin') return next();

            const cacheKey = `rbac:permit:${user.id}:${module}:${action}`;
            const cachedPermit = await getCache(cacheKey);

            if (cachedPermit === true) return next();
            if (cachedPermit === false) {
                return res.status(403).json({
                    message: `Access Denied: You do not have '${action}' permission for '${module}'`
                });
            }

            // Check permissions across ALL assigned roles (Union/OR logic)
            const dbPermissionName = `${action} ${module}`;

            const [permRows] = await db.query(`
                SELECT 1
                FROM role_permissions rp
                JOIN permissions p ON rp.permission_id = p.id
                JOIN user_roles ur ON rp.role_id = ur.role_id
                WHERE ur.user_id = ? 
                AND p.name = ? 
                AND p.module = ? 
                AND rp.allowed = true
                LIMIT 1
            `, [user.id, dbPermissionName, module]);

            if (permRows.length > 0) {
                await setCache(cacheKey, true, 900); // 15 mins cache
                return next();
            }

            // Fallback: Also check the primary 'role' column for legacy/single-role support
            const [legacyPermRows] = await db.query(`
                SELECT 1
                FROM role_permissions rp
                JOIN permissions p ON rp.permission_id = p.id
                JOIN roles r ON rp.role_id = r.id
                WHERE r.name = ?
                AND p.name = ?
                AND p.module = ?
                AND rp.allowed = true
                LIMIT 1
            `, [user.role || 'Viewer', dbPermissionName, module]);

            if (legacyPermRows.length > 0) {
                await setCache(cacheKey, true, 900);
                return next();
            }

            await setCache(cacheKey, false, 300); // Cache denials for 5 mins
            return res.status(403).json({
                message: `Access Denied: You do not have '${action}' permission for '${module}'`
            });

        } catch (error) {
            console.error('RBAC Middleware Error:', error);
            res.status(500).json({ message: 'Internal server error during permission check' });
        }
    };
};

module.exports = { checkPermission };
