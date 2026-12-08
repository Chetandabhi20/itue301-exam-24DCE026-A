const mongoose = require('mongoose');

const ParcelSchema = new mongoose.Schema({
  trackingId: {
    type: String,
    required: [true, 'Tracking ID is required'],
    unique: true
  },
  customerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Customer',
    required: [true, 'Customer ID is required']
  },
  originHubId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Hub',
    required: [true, 'Origin hub is required']
  },
  destinationCity: {
    type: String,
    required: [true, 'Destination city is required'],
    trim: true
  },
  weightKg: {
    type: Number,
    required: [true, 'Weight is required'],
    min: [0.1, 'Weight must be at least 0.1 kg'],
    max: [30, 'Weight cannot exceed 30 kg']
  },
  serviceType: {
    type: String,
    enum: ['standard', 'express'],
    default: 'standard'
  },
  charge: {
    type: Number,
    required: [true, 'Charge is required'],
    min: [0, 'Charge cannot be negative']
  },
  status: {
    type: String,
    enum: ['booked', 'in-transit', 'out-for-delivery', 'delivered', 'cancelled'],
    default: 'booked'
  }
}, {
  timestamps: true,
  collection: 'Parcel'
});

// Compound index for customer queries sorted by date
ParcelSchema.index({ customerId: 1, createdAt: -1 });

module.exports = mongoose.model('Parcel', ParcelSchema);