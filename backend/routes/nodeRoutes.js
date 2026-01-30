const express = require('express');
const router = express.Router();
const nodeController = require('../controllers/nodeController');
const { verifyToken } = require('../middleware/auth');
const { checkPermission } = require('../middleware/rbac');

router.get('/', verifyToken, checkPermission('Airport', 'View'), nodeController.getAllNodes);
router.post('/', verifyToken, checkPermission('Airport', 'Create'), nodeController.createNode);
router.put('/:id', verifyToken, checkPermission('Airport', 'Edit'), nodeController.updateNode);
router.delete('/:id', verifyToken, checkPermission('Airport', 'Delete'), nodeController.deleteNode);

router.get('/kpis', verifyToken, checkPermission('Airport', 'View'), nodeController.getKpis);
router.get('/charts', verifyToken, checkPermission('Airport', 'View'), nodeController.getChartData);

module.exports = router;
