/**
 * Generate unique tracking ID
 * Format: "SP" + Date.now() + 3 random digits
 */
function generateTrackingId() {
  return 'SP' + Date.now() + Math.floor(100 + Math.random() * 900);
}

module.exports = generateTrackingId;