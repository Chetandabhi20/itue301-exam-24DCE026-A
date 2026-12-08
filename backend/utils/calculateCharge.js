/**
 * Calculate parcel charge based on weight and service type
 * Charge = (50 + 20 * weightKg) * (serviceType === 'express' ? 1.5 : 1)
 * Rounded to nearest rupee
 */
function calculateCharge(weightKg, serviceType) {
  return Math.round((50 + 20 * weightKg) * (serviceType === 'express' ? 1.5 : 1));
}

module.exports = calculateCharge;