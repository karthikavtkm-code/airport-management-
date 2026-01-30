const db = require('../config/db');
const { validateHierarchy } = require('../utils/hierarchyValidator');
const { emitUpdate } = require('../utils/socketLogger');
const { getCache, setCache, delCacheByPattern } = require('../utils/redis');

exports.getAllNodes = async (req, res) => {
    try {
        const cacheKey = 'nodes:all';
        const cachedNodes = await getCache(cacheKey);
        if (cachedNodes) return res.json(cachedNodes);

        const [rows] = await db.query('SELECT * FROM airport_nodes');

        await setCache(cacheKey, rows, 600); // 10 mins cache
        res.json(rows);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.createNode = async (req, res) => {
    const { name, node_type, parent_id, status, passenger_count, departure_time, gate_utilization } = req.body;

    try {
        let parentType = null;
        if (parent_id) {
            const [parent] = await db.query('SELECT node_type FROM airport_nodes WHERE id = ?', [parent_id]);
            if (parent.length === 0) return res.status(404).json({ message: 'Parent node not found' });
            parentType = parent[0].node_type;
        }

        const validation = validateHierarchy(parentType, node_type);
        if (!validation.valid) {
            return res.status(400).json({ message: validation.message });
        }

        // RBAC Check for Sub-Level Users
        if (req.user.role === 'sub_level') {
            // A sub-level user can only create breadchildren of their assigned node
            // For simplicity, we check if the parent_id is under their assigned_node_id
            // This would normally require a recursive check or path-based structure, 
            // but for this task we'll ensure the parent matches or descends from their node.
            // In a real production app, we'd use MPTT or Closure Table for efficient hierarchy checks.
            const [isDescendant] = await db.query(
                'WITH RECURSIVE descendants AS (SELECT id FROM airport_nodes WHERE id = ? UNION ALL SELECT n.id FROM airport_nodes n JOIN descendants d ON n.parent_id = d.id) SELECT id FROM descendants WHERE id = ?',
                [req.user.assigned_node_id, parent_id]
            );
            if (isDescendant.length === 0 && req.user.assigned_node_id !== parent_id) {
                return res.status(403).json({ message: 'Access denied: You can only manage nodes within your assigned section.' });
            }
        }

        const [result] = await db.query(
            'INSERT INTO airport_nodes (name, node_type, parent_id, status, passenger_count, departure_time, gate_utilization) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [name, node_type, parent_id, status || 'Active', passenger_count || 0, departure_time || null, gate_utilization || 0]
        );

        const newNode = { id: result.insertId, name, node_type, parent_id };

        // Invalidate node caches
        await delCacheByPattern('nodes:*');
        await delCacheByPattern('dashboard:*');

        emitUpdate(req, 'node_created', newNode);
        emitUpdate(req, 'kpi_updated', {});
        res.status(201).json(newNode);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.updateNode = async (req, res) => {
    const { id } = req.params;
    const { name, status, passenger_count, departure_time, gate_utilization } = req.body;

    try {
        // RBAC Check
        if (req.user.role === 'sub_level') {
            const [isDescendant] = await db.query(
                'WITH RECURSIVE descendants AS (SELECT id FROM airport_nodes WHERE id = ? UNION ALL SELECT n.id FROM airport_nodes n JOIN descendants d ON n.parent_id = d.id) SELECT id FROM descendants WHERE id = ?',
                [req.user.assigned_node_id, id]
            );
            if (isDescendant.length === 0 && req.user.assigned_node_id != id) {
                return res.status(403).json({ message: 'Access denied' });
            }
        }

        await db.query(
            'UPDATE airport_nodes SET name = ?, status = ?, passenger_count = ?, departure_time = ?, gate_utilization = ? WHERE id = ?',
            [name, status, passenger_count, departure_time, gate_utilization, id]
        );

        // Invalidate node caches
        await delCacheByPattern('nodes:*');
        await delCacheByPattern('dashboard:*');

        emitUpdate(req, 'node_updated', { id, name, status, passenger_count });
        emitUpdate(req, 'kpi_updated', {});
        res.json({ message: 'Node updated successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.deleteNode = async (req, res) => {
    const { id } = req.params;

    try {
        // ... (RBAC Check) ...
        if (req.user.role === 'sub_level') {
            const [isDescendant] = await db.query(
                'WITH RECURSIVE descendants AS (SELECT id FROM airport_nodes WHERE id = ? UNION ALL SELECT n.id FROM airport_nodes n JOIN descendants d ON n.parent_id = d.id) SELECT id FROM descendants WHERE id = ?',
                [req.user.assigned_node_id, id]
            );
            if (isDescendant.length === 0 && req.user.assigned_node_id != id) {
                return res.status(403).json({ message: 'Access denied' });
            }
        }

        await db.query('DELETE FROM airport_nodes WHERE id = ?', [id]);

        // Invalidate node caches
        await delCacheByPattern('nodes:*');
        await delCacheByPattern('dashboard:*');

        emitUpdate(req, 'node_deleted', { id });
        emitUpdate(req, 'kpi_updated', {});
        res.json({ message: 'Node deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.getKpis = async (req, res) => {
    try {
        const cacheKey = 'dashboard:kpis';
        const cachedKpis = await getCache(cacheKey);
        if (cachedKpis) return res.json(cachedKpis);

        const [activeFlights] = await db.query('SELECT COUNT(*) as count FROM airport_nodes WHERE node_type = "Flight" AND status = "Active"');
        const [delayedFlights] = await db.query('SELECT COUNT(*) as count FROM airport_nodes WHERE node_type = "Flight" AND status = "Delayed"');
        const [totalPassengers] = await db.query('SELECT SUM(passenger_count) as count FROM airport_nodes WHERE node_type = "Passenger Group"');
        const [gateUsage] = await db.query('SELECT AVG(gate_utilization) as avg FROM airport_nodes WHERE node_type = "Gate"');

        const kpis = {
            activeFlights: activeFlights[0].count,
            delayedFlights: delayedFlights[0].count,
            totalPassengers: totalPassengers[0].count || 0,
            gateUtilization: Math.round(gateUsage[0].avg || 0)
        };

        await setCache(cacheKey, kpis, 300); // 5 mins cache
        res.json(kpis);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.getChartData = async (req, res) => {
    try {
        const cacheKey = 'dashboard:charts';
        const cachedCharts = await getCache(cacheKey);
        if (cachedCharts) return res.json(cachedCharts);

        // Flights per Terminal (Requires joining through Concourse and Gate)
        const [flightsPerTerminal] = await db.query(`
            SELECT t.name as terminal, COUNT(f.id) as count
            FROM airport_nodes t
            LEFT JOIN airport_nodes c ON c.parent_id = t.id AND c.node_type = 'Concourse'
            LEFT JOIN airport_nodes g ON g.parent_id = c.id AND g.node_type = 'Gate'
            LEFT JOIN airport_nodes f ON f.parent_id = g.id AND f.node_type = 'Flight'
            WHERE t.node_type = 'Terminal'
            GROUP BY t.id
        `);

        // Passengers per Terminal
        const [passengersPerTerminal] = await db.query(`
            SELECT t.name as terminal, SUM(pg.passenger_count) as count
            FROM airport_nodes t
            LEFT JOIN airport_nodes c ON c.parent_id = t.id AND c.node_type = 'Concourse'
            LEFT JOIN airport_nodes g ON g.parent_id = c.id AND g.node_type = 'Gate'
            LEFT JOIN airport_nodes f ON f.parent_id = g.id AND f.node_type = 'Flight'
            LEFT JOIN airport_nodes pg ON pg.parent_id = f.id AND pg.node_type = 'Passenger Group'
            WHERE t.node_type = 'Terminal'
            GROUP BY t.id
        `);

        const chartData = { flightsPerTerminal, passengersPerTerminal };
        await setCache(cacheKey, chartData, 600); // 10 mins cache
        res.json(chartData);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
