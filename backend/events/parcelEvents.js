const EventEmitter = require('events');

class ParcelEvents extends EventEmitter {}

const parcelEvents = new ParcelEvents();

// Error handler to prevent listener crashes from crashing the server
parcelEvents.on('error', (err) => {
  console.error('[ParcelEvents] error:', err.message);
});

module.exports = parcelEvents;