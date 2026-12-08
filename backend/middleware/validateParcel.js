/**
 * Parcel validation middleware (runs before database calls)
 * Validates and sanitizes parcel input
 */
function validateParcel(req, res, next) {
  const errors = [];

  // originHubId must be present
  if (!req.body.originHubId) {
    errors.push('Origin hub is required');
  }

  // destinationCity must be non-empty string after trim
  const destinationCity = req.body.destinationCity;
  if (!destinationCity || typeof destinationCity !== 'string' || destinationCity.trim() === '') {
    errors.push('Destination city is required');
  }

  // weightKg must be a real number
  const weightKg = Number(req.body.weightKg);
  if (weightKg === null || weightKg === undefined || weightKg === '' || isNaN(weightKg)) {
    errors.push('Weight is required');
  }

  // serviceType validation
  if (req.body.serviceType && req.body.serviceType !== 'standard' && req.body.serviceType !== 'express') {
    errors.push('Service type must be standard or express');
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors
    });
  }

  // Clean and normalize the data
  req.body.destinationCity = destinationCity.trim();
  req.body.weightKg = weightKg;
  req.body.serviceType = req.body.serviceType || 'standard';

  next();
}

module.exports = validateParcel;