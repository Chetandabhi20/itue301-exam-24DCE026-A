const Hub = require('../models/Hub');
const asyncHandler = require('../utils/asyncHandler');
const { cache, HUBS_CACHE_KEY } = require('../utils/cache');

// GET /api/v1/hubs
const getHubs = asyncHandler(async (req, res) => {
  // Check cache first
  const cached = cache.get(HUBS_CACHE_KEY);

  if (cached) {
    res.set('X-Cache', 'HIT');
    return res.status(200).json({
      success: true,
      count: cached.length,
      data: cached
    });
  }

  // Query from database if not cached
  const hubs = await Hub.find().sort({ city: 1 }).lean();

  // Store in cache
  cache.set(HUBS_CACHE_KEY, hubs);

  res.set('X-Cache', 'MISS');
  res.status(200).json({
    success: true,
    count: hubs.length,
    data: hubs
  });
});

// PATCH /api/v1/hubs/:id
const updateHub = asyncHandler(async (req, res) => {
  const hub = await Hub.findById(req.params.id);

  if (!hub) {
    return res.status(404).json({
      success: false,
      message: 'Hub not found'
    });
  }

  // Toggle isOperational status
  hub.isOperational = !hub.isOperational;
  await hub.save();

  // Invalidate cache
  cache.del(HUBS_CACHE_KEY);

  res.status(200).json({
    success: true,
    data: hub
  });
});

module.exports = { getHubs, updateHub };