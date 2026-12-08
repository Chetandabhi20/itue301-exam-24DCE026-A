const express = require('express');
const router = express.Router();
const { getHubs, updateHub } = require('../controllers/hubController');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');

// GET /api/v1/hubs (public)
router.get('/', getHubs);

// PATCH /api/v1/hubs/:id (agent only)
router.patch('/:id', authGuard, authorize('agent'), updateHub);

module.exports = router;