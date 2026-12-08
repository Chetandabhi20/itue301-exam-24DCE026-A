const Parcel = require('../models/Parcel');
const Hub = require('../models/Hub');
const Customer = require('../models/Customer');
const asyncHandler = require('../utils/asyncHandler');
const calculateCharge = require('../utils/calculateCharge');
const generateTrackingId = require('../utils/generateTrackingId');
const parcelEvents = require('../events/parcelEvents');

// POST /api/v1/parcels
const createParcel = asyncHandler(async (req, res) => {
  const { originHubId, destinationCity, weightKg, serviceType } = req.body;

  // Check if hub exists and is operational
  const hub = await Hub.findById(originHubId);

  if (!hub || !hub.isOperational) {
    return res.status(400).json({
      success: false,
      message: 'Origin hub does not exist or is not operational'
    });
  }

  // Calculate charge on the server
  const charge = calculateCharge(weightKg, serviceType);

  // Generate tracking ID
  const trackingId = generateTrackingId();

  // Create parcel
  const parcel = await Parcel.create({
    trackingId,
    customerId: req.user.id,
    originHubId,
    destinationCity,
    weightKg,
    serviceType,
    charge
  });

  // Get customer email for notification
  const customer = await Customer.findById(req.user.id);

  // Emit parcel-booked event (non-blocking)
  parcelEvents.emit('parcel-booked', {
    trackingId,
    destinationCity,
    customerEmail: customer.email
  });

  // Populate originHubId and return
  await parcel.populate('originHubId', 'name city');

  res.status(201).json({
    success: true,
    data: parcel
  });
});

// GET /api/v1/parcels/my
const getMyParcels = asyncHandler(async (req, res) => {
  const parcels = await Parcel.find({ customerId: req.user.id })
    .sort({ createdAt: -1 })
    .populate('originHubId', 'name city')
    .lean();

  res.status(200).json({
    success: true,
    count: parcels.length,
    data: parcels
  });
});

// PATCH /api/v1/parcels/:id/cancel
const cancelParcel = asyncHandler(async (req, res) => {
  const parcel = await Parcel.findById(req.params.id);

  if (!parcel) {
    return res.status(404).json({
      success: false,
      message: 'Parcel not found'
    });
  }

  // Check ownership
  if (parcel.customerId.toString() !== req.user.id) {
    return res.status(403).json({
      success: false,
      message: 'You can only cancel your own parcels'
    });
  }

  // Only booked parcels can be cancelled
  if (parcel.status !== 'booked') {
    return res.status(400).json({
      success: false,
      message: "Only parcels with status 'booked' can be cancelled"
    });
  }

  // Cancel the parcel
  parcel.status = 'cancelled';
  await parcel.save();

  // Populate and return
  await parcel.populate('originHubId', 'name city');

  res.status(200).json({
    success: true,
    data: parcel
  });
});

// PATCH /api/v1/parcels/:id/status
const updateParcelStatus = asyncHandler(async (req, res) => {
  const { status: newStatus } = req.body;
  const FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];

  const parcel = await Parcel.findById(req.params.id);

  if (!parcel) {
    return res.status(404).json({
      success: false,
      message: 'Parcel not found'
    });
  }

  // Cannot update cancelled or already delivered parcels
  if (parcel.status === 'cancelled' || parcel.status === 'delivered') {
    return res.status(400).json({
      success: false,
      message: `Cannot change status of parcel with status '${parcel.status}'`
    });
  }

  // Validate new status is in FLOW
  if (!FLOW.includes(newStatus)) {
    return res.status(400).json({
      success: false,
      message: `Invalid status. Must be one of: ${FLOW.join(', ')}`
    });
  }

  // Check if status progression is valid (only next step allowed)
  const currentIndex = FLOW.indexOf(parcel.status);
  const newIndex = FLOW.indexOf(newStatus);

  if (newIndex !== currentIndex + 1) {
    const nextStatus = FLOW[currentIndex + 1];
    return res.status(400).json({
      success: false,
      message: `Invalid status transition. Current status is '${parcel.status}'. Next status must be '${nextStatus}'`
    });
  }

  // Update status
  parcel.status = newStatus;
  await parcel.save();

  // Populate and return
  await parcel.populate('originHubId', 'name city');

  res.status(200).json({
    success: true,
    data: parcel
  });
});

module.exports = {
  createParcel,
  getMyParcels,
  cancelParcel,
  updateParcelStatus
};