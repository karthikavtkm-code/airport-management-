const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { emitUpdate } = require('../utils/socketLogger');
const { verifyToken } = require('../middleware/auth');
const { checkPermission } = require('../middleware/rbac');
const { getCache, setCache, delCacheByPattern } = require('../utils/redis');

// Get all roles (Requires View permission on Roles)
router.get('/', verifyToken, checkPermission('Roles', 'View'), async (req, res) => {
    try {
        const cacheKey = 'rbac:roles:all';
        const cachedRoles = await getCache(cacheKey);
        if (cachedRoles) return res.json(cachedRoles);

        const [roles] = await db.query(`
            SELECT 
                r.*,
                COUNT(DISTINCT rp.permission_id) as permissionCount
            FROM roles r
            LEFT JOIN role_permissions rp ON r.id = rp.role_id
            GROUP BY r.id
            ORDER BY r.name
        `);

        await setCache(cacheKey, roles, 1800); // 30 mins cache
        res.json(roles);
    } catch (error) {
        console.error('Error fetching roles:', error);
        res.status(500).json({ message: 'Failed to fetch roles' });
    }
});

// Get single role by ID (Requires View permission on Roles)
router.get('/:id', verifyToken, checkPermission('Roles', 'View'), async (req, res) => {
    try {
        const cacheKey = `rbac:roles:one:${req.params.id}`;
        const cachedRole = await getCache(cacheKey);
        if (cachedRole) return res.json(cachedRole);

        const [roles] = await db.query(
            'SELECT * FROM roles WHERE id = ?',
            [req.params.id]
        );

        if (roles.length === 0) {
            return res.status(404).json({ message: 'Role not found' });
        }

        await setCache(cacheKey, roles[0], 1800);
        res.json(roles[0]);
    } catch (error) {
        console.error('Error fetching role:', error);
        res.status(500).json({ message: 'Failed to fetch role' });
    }
});

// Create new role (Requires Create permission on Roles)
router.post('/', verifyToken, checkPermission('Roles', 'Create'), async (req, res) => {
    try {
        const { name, description, status } = req.body;

        if (!name) {
            return res.status(400).json({
                message: 'Role name is required'
            });
        }

        const [result] = await db.query(
            'INSERT INTO roles (name, description, status) VALUES (?, ?, ?)',
            [name, description || '', status || 'Active']
        );

        await delCacheByPattern('rbac:*');

        emitUpdate(req, 'resource_created_roles', { id: result.insertId, name, description: description || '', status: status || 'Active' });
        res.status(201).json({
            id: result.insertId,
            name,
            description: description || '',
            status: status || 'Active'
        });
    } catch (error) {
        console.error('Error creating role:', error);
        res.status(500).json({ message: 'Failed to create role' });
    }
});

// Update role (Requires Edit permission on Roles)
router.put('/:id', verifyToken, checkPermission('Roles', 'Edit'), async (req, res) => {
    try {
        const { name, description, status } = req.body;

        const [result] = await db.query(
            'UPDATE roles SET name = ?, description = ?, status = ? WHERE id = ?',
            [name, description, status, req.params.id]
        );

        await delCacheByPattern('rbac:*');

        emitUpdate(req, 'resource_updated_roles', { id: req.params.id, name, description, status });
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Role not found' });
        }

        res.json({ message: 'Role updated successfully' });
    } catch (error) {
        console.error('Error updating role:', error);
        res.status(500).json({ message: 'Failed to update role' });
    }
});

// Delete role (Requires Delete permission on Roles)
router.delete('/:id', verifyToken, checkPermission('Roles', 'Delete'), async (req, res) => {
    try {
        // First, delete any role-permission associations
        await db.query('DELETE FROM role_permissions WHERE role_id = ?', [req.params.id]);

        // Then delete the role
        const [result] = await db.query('DELETE FROM roles WHERE id = ?', [req.params.id]);

        await delCacheByPattern('rbac:*');

        emitUpdate(req, 'resource_deleted_roles', { id: req.params.id });
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Role not found' });
        }

        res.json({ message: 'Role deleted successfully' });
    } catch (error) {
        console.error('Error deleting role:', error);
        res.status(500).json({ message: 'Failed to delete role' });
    }
});

// Get permissions for a role (Requires View permission on Action Control)
router.get('/:id/permissions', verifyToken, checkPermission('Action Control', 'View'), async (req, res) => {
    try {
        const cacheKey = `rbac:roles:perms:${req.params.id}`;
        const cachedPerms = await getCache(cacheKey);
        if (cachedPerms) return res.json(cachedPerms);

        const [permissions] = await db.query(`
            SELECT p.*, rp.allowed
            FROM permissions p
            LEFT JOIN role_permissions rp ON p.id = rp.permission_id AND rp.role_id = ?
        `, [req.params.id]);

        await setCache(cacheKey, permissions, 1800);
        res.json(permissions);
    } catch (error) {
        console.error('Error fetching role permissions:', error);
        res.status(500).json({ message: 'Failed to fetch role permissions' });
    }
});

// Update permissions for a role (Requires Edit permission on Action Control)
router.put('/:id/permissions', verifyToken, checkPermission('Action Control', 'Edit'), async (req, res) => {
    const connection = await db.getConnection();
    try {
        await connection.beginTransaction();
        const { permissionIds } = req.body;
        const roleId = req.params.id;

        // Delete existing permissions for this role
        await connection.query('DELETE FROM role_permissions WHERE role_id = ?', [roleId]);

        // Insert new permissions
        if (permissionIds && permissionIds.length > 0) {
            const values = permissionIds.map(permId => [roleId, permId, true]);
            await connection.query(
                'INSERT INTO role_permissions (role_id, permission_id, allowed) VALUES ?',
                [values]
            );
        }

        await connection.commit();

        await delCacheByPattern('rbac:*');

        emitUpdate(req, 'permissions_updated', { roleId });
        res.json({ message: 'Role permissions updated successfully' });
    } catch (error) {
        await connection.rollback();
        console.error('Error updating role permissions:', error);
        res.status(500).json({ message: 'Failed to update role permissions' });
    } finally {
        connection.release();
    }
});

module.exports = router;
