const parcelEvents = require('../events/parcelEvents');

/**
 * Notification listener for parcel-booked events
 * Simulates sending notification with a 2-second delay
 */
parcelEvents.on('parcel-booked', async (payload) => {
  try {
    const { trackingId, destinationCity, customerEmail } = payload;
    const timestamp = new Date().toISOString();

    console.log(`[NOTIFY] start ${timestamp} trackingId=${trackingId} city=${destinationCity} email=${customerEmail}`);

    // Simulate notification delay
    await new Promise(resolve => setTimeout(resolve, 2000));

    const doneTimestamp = new Date().toISOString();
    console.log(`[NOTIFY] done ${doneTimestamp} trackingId=${trackingId}`);

  } catch (err) {
    console.error('[NOTIFY] error:', err.message);
  }
});