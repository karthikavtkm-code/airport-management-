const express = require('express');
const router = express.Router();
const db = require('../config/db');

// Get all permissions
router.get('/', async (req, res) => {
    try {
        const [permissions] = await db.query(`
            SELECT 
                p.*,
                COUNT(DISTINCT rp.role_id) as assignedRoles
            FROM permissions p
            LEFT JOIN role_permissions rp ON p.id = rp.permission_id
            GROUP BY p.id
            ORDER BY p.module, p.name
        `);
        res.json(permissions);
    } catch (error) {
        console.error('Error fetching permissions:', error);
        res.status(500).json({ message: 'Failed to fetch permissions' });
    }
});

// Get single permission by ID
router.get('/:id', async (req, res) => {
    try {
        const [permissions] = await db.query(
            'SELECT * FROM permissions WHERE id = ?',
            [req.params.id]
        );

        if (permissions.length === 0) {
            return res.status(404).json({ message: 'Permission not found' });
        }

        res.json(permissions[0]);
    } catch (error) {
        console.error('Error fetching permission:', error);
        res.status(500).json({ message: 'Failed to fetch permission' });
    }
});

// Create new permission
router.post('/', async (req, res) => {
    try {
        const { name, module, description, status } = req.body;

        if (!name || !module || !description) {
            return res.status(400).json({
                message: 'Permission name, module, and description are required'
            });
        }

        const [result] = await db.query(
            'INSERT INTO permissions (name, module, description, status) VALUES (?, ?, ?, ?)',
            [name, module, description, status || 'Active']
        );

        res.status(201).json({
            id: result.insertId,
            name,
            module,
            description,
            status: status || 'Active'
        });
    } catch (error) {
        console.error('Error creating permission:', error);
        res.status(500).json({ message: 'Failed to create permission' });
    }
});

// Update permission
router.put('/:id', async (req, res) => {
    try {
        const { name, module, description, status } = req.body;

        const [result] = await db.query(
            'UPDATE permissions SET name = ?, module = ?, description = ?, status = ? WHERE id = ?',
            [name, module, description, status, req.params.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Permission not found' });
        }

        res.json({ message: 'Permission updated successfully' });
    } catch (error) {
        console.error('Error updating permission:', error);
        res.status(500).json({ message: 'Failed to update permission' });
    }
});

// Delete permission
router.delete('/:id', async (req, res) => {
    try {
        // First, delete any role-permission associations
        await db.query('DELETE FROM role_permissions WHERE permission_id = ?', [req.params.id]);

        // Then delete the permission
        const [result] = await db.query('DELETE FROM permissions WHERE id = ?', [req.params.id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Permission not found' });
        }

        res.json({ message: 'Permission deleted successfully' });
    } catch (error) {
        console.error('Error deleting permission:', error);
        res.status(500).json({ message: 'Failed to delete permission' });
    }
});

// Get roles assigned to a permission
router.get('/:id/roles', async (req, res) => {
    try {
        const [roles] = await db.query(`
            SELECT r.*, rp.allowed
            FROM roles r
            LEFT JOIN role_permissions rp ON r.id = rp.role_id AND rp.permission_id = ?
        `, [req.params.id]);

        res.json(roles);
    } catch (error) {
        console.error('Error fetching permission roles:', error);
        res.status(500).json({ message: 'Failed to fetch permission roles' });
    }
});

// Update role-permission assignments for a permission
router.put('/:id/roles', async (req, res) => {
    try {
        const { rolePermissions } = req.body;
        const permissionId = req.params.id;

        // Delete existing role-permission associations for this permission
        await db.query('DELETE FROM role_permissions WHERE permission_id = ?', [permissionId]);

        // Insert new associations
        if (rolePermissions && Object.keys(rolePermissions).length > 0) {
            const values = Object.entries(rolePermissions)
                .filter(([roleId, allowed]) => allowed) // Only insert allowed permissions
                .map(([roleId, allowed]) => [permissionId, roleId, allowed]);

            if (values.length > 0) {
                await db.query(
                    'INSERT INTO role_permissions (permission_id, role_id, allowed) VALUES ?',
                    [values]
                );
            }
        }

        res.json({ message: 'Role-permission assignments updated successfully' });
    } catch (error) {
        console.error('Error updating role-permission assignments:', error);
        res.status(500).json({ message: 'Failed to update role-permission assignments' });
    }
});

module.exports = router;
