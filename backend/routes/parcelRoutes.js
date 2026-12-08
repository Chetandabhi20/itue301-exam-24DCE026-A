const express = require('express');
const router = express.Router();
const {
  createParcel,
  getMyParcels,
  cancelParcel,
  updateParcelStatus
} = require('../controllers/parcelController');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateParcel = require('../middleware/validateParcel');

// POST /api/v1/parcels (customer only)
router.post(
  '/',
  authGuard,
  authorize('customer'),
  validateParcel,
  createParcel
);

// GET /api/v1/parcels/my (any logged-in user)
router.get('/my', authGuard, getMyParcels);

// PATCH /api/v1/parcels/:id/cancel (owner only)
router.patch('/:id/cancel', authGuard, cancelParcel);

// PATCH /api/v1/parcels/:id/status (agent only)
router.patch(
  '/:id/status',
  authGuard,
  authorize('agent'),
  updateParcelStatus
);

module.exports = router;