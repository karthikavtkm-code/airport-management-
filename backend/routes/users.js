const express = require('express');
const router = require('express').Router();
const db = require('../config/db');
const { emitUpdate } = require('../utils/socketLogger');
const bcrypt = require('bcryptjs');
const { verifyToken } = require('../middleware/auth');
const { checkPermission } = require('../middleware/rbac');

// GET all users (with multi-role support)
router.get('/', verifyToken, checkPermission('Users', 'View'), async (req, res) => {
    try {
        const [users] = await db.query(`
            SELECT 
                u.id, u.name, u.email, u.phone, u.username, u.department, u.status, u.last_login, u.created_at,
                GROUP_CONCAT(r.name) as roles_list
            FROM users u
            LEFT JOIN user_roles ur ON u.id = ur.user_id
            LEFT JOIN roles r ON ur.role_id = r.id
            GROUP BY u.id
            ORDER BY u.created_at DESC
        `);

        const formattedUsers = users.map(user => ({
            ...user,
            roles: user.roles_list ? user.roles_list.split(',') : [],
            role: user.roles_list ? user.roles_list.split(',')[0] : 'Viewer', // Legacy fallback
            lastLogin: user.last_login ? new Date(user.last_login).toLocaleString() : 'Never',
            created: user.created_at ? new Date(user.created_at).toISOString().split('T')[0] : ''
        }));

        res.json(formattedUsers);
    } catch (error) {
        console.error('Error fetching users:', error);
        res.status(500).json({ message: 'Failed to fetch users' });
    }
});

// POST create user (Multi-role support)
router.post('/', verifyToken, checkPermission('Users', 'Create'), async (req, res) => {
    const { name, email, phone, username, password, roles, department, status } = req.body;

    if (!username || !password || !roles || roles.length === 0) {
        return res.status(400).json({ message: 'Username, password, and at least one role are required.' });
    }

    const conn = await db.getConnection();
    try {
        await conn.beginTransaction();

        const [existing] = await conn.query('SELECT id FROM users WHERE username = ? OR email = ?', [username, email]);
        if (existing.length > 0) {
            await conn.rollback();
            return res.status(409).json({ message: 'Username or email already exists.' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const primaryRole = roles[0];

        const [result] = await conn.query(
            `INSERT INTO users (name, email, phone, username, password, role, department, status) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [name, email, phone, username, hashedPassword, primaryRole, department, status || 'Active']
        );
        const userId = result.insertId;

        // Sync roles in user_roles table
        if (roles && roles.length > 0) {
            for (const rName of roles) {
                const [roleRows] = await conn.query('SELECT id FROM roles WHERE name = ?', [rName]);
                if (roleRows.length > 0) {
                    await conn.query('INSERT IGNORE INTO user_roles (user_id, role_id) VALUES (?, ?)', [userId, roleRows[0].id]);
                }
            }
        }

        await conn.commit();
        emitUpdate(req, 'resource_created_users', { id: userId, username, name });
        res.status(201).json({ id: userId, message: 'User created successfully' });
    } catch (error) {
        await conn.rollback();
        console.error('Error creating user:', error);
        res.status(500).json({ message: 'Failed to create user' });
    } finally {
        conn.release();
    }
});

// PUT update user (Multi-role support)
router.put('/:id', verifyToken, checkPermission('Users', 'Edit'), async (req, res) => {
    const { id } = req.params;
    const { name, email, phone, username, password, roles, department, status } = req.body;

    const conn = await db.getConnection();
    try {
        await conn.beginTransaction();

        let query = 'UPDATE users SET name=?, email=?, phone=?, username=?, role=?, department=?, status=?';
        let params = [name, email, phone, username, roles[0], department, status];

        if (password && password.trim() !== '') {
            const hashedPassword = await bcrypt.hash(password, 10);
            query += ', password=?';
            params.push(hashedPassword);
        }

        query += ' WHERE id=?';
        params.push(id);

        await conn.query(query, params);

        // Update Roles
        if (roles && roles.length > 0) {
            // Remove old roles
            await conn.query('DELETE FROM user_roles WHERE user_id = ?', [id]);
            // Insert new ones
            for (const rName of roles) {
                const [roleRows] = await conn.query('SELECT id FROM roles WHERE name = ?', [rName]);
                if (roleRows.length > 0) {
                    await conn.query('INSERT IGNORE INTO user_roles (user_id, role_id) VALUES (?, ?)', [id, roleRows[0].id]);
                }
            }
        }

        await conn.commit();
        emitUpdate(req, 'resource_updated_users', { id, username, name });
        res.json({ message: 'User updated successfully' });
    } catch (error) {
        await conn.rollback();
        console.error('Error updating user:', error);
        res.status(500).json({ message: 'Failed to update user' });
    } finally {
        conn.release();
    }
});

// PATCH update status (block/unblock)
router.patch('/:id/status', verifyToken, checkPermission('Users', 'Edit'), async (req, res) => {
    const { id } = req.params;
    const { status } = req.body; // Expect 'Active' or 'Inactive'

    try {
        await db.query('UPDATE users SET status = ? WHERE id = ?', [status, id]);
        emitUpdate(req, 'user_status_updated', { id, status });
        res.json({ message: `User status updated to ${status}` });
    } catch (error) {
        console.error('Error updating user status:', error);
        res.status(500).json({ message: 'Failed to update status' });
    }
});

// DELETE user
router.delete('/:id', verifyToken, checkPermission('Users', 'Delete'), async (req, res) => {
    const { id } = req.params;
    try {
        await db.query('DELETE FROM users WHERE id = ?', [id]);
        emitUpdate(req, 'resource_deleted_users', { id });
        res.json({ message: 'User deleted successfully' });
    } catch (error) {
        console.error('Error deleting user:', error);
        res.status(500).json({ message: 'Failed to delete user' });
    }
});

module.exports = router;
