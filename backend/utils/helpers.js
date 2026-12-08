// Utils
const calculateCharge = (weightKg, serviceType) => {
  const base = 50 + 20 * weightKg;
  const multiplier = serviceType === 'express' ? 1.5 : 1;
  return Math.round(base * multiplier);
};

const generateTrackingId = () => {
  return 'SP' + Date.now() + Math.floor(100 + Math.random() * 900);
};

const asyncHandler = (fn) => {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

module.exports = { calculateCharge, generateTrackingId, asyncHandler };