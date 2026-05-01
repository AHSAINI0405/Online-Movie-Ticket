const rateLimit = require('express-rate-limit');

// Basic Queue/Rate Limiter for popular shows
const bookingQueueLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 50, // limit each IP to 50 booking requests per windowMs
  message: { message: 'High demand for this show. You have been placed in a queue, please try again in a minute.' },
  standardHeaders: true,
  legacyHeaders: false,
});

module.exports = { bookingQueueLimiter };
