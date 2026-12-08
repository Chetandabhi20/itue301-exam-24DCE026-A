/**
 * Request logging middleware
 * Logs: [METHOD] [PATH] [STATUS] [RESPONSE-TIME ms]
 */
function requestLogger(req, res, next) {
  const startTime = process.hrtime.bigint();

  res.on('finish', () => {
    const endTime = process.hrtime.bigint();
    const durationMs = Number(endTime - startTime) / 1000000;
    const durationFormatted = durationMs.toFixed(1);

    console.log(`[${req.method}] [${req.originalUrl}] [${res.statusCode}] [${durationFormatted}ms]`);
  });

  next();
}

module.exports = requestLogger;