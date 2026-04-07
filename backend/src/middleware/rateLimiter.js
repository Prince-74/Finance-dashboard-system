import rateLimit from 'express-rate-limit';

const isDev = process.env.NODE_ENV !== 'production';

function jsonLimitHandler(message) {
  return (req, res) => {
    res.status(429).json({
      success: false,
      message,
      data: null,
    });
  };
}

export const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: 'Too many requests, please try again later',
  handler: jsonLimitHandler('Too many requests, please try again later.'),
  standardHeaders: true,
  legacyHeaders: false,
});

export const authLimiter = rateLimit({
  windowMs: isDev ? 60 * 1000 : 10 * 60 * 1000,
  max: isDev ? 80 : 20,
  message: 'Too many login or signup attempts, please wait and try again.',
  handler: jsonLimitHandler('Too many login or signup attempts, please wait and try again.'),
  skipSuccessfulRequests: true,
  standardHeaders: true,
  legacyHeaders: false,
});

export const apilimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 30,
  message: 'Too many API requests, please try again later',
  handler: jsonLimitHandler('Too many API requests, please try again later.'),
  standardHeaders: true,
  legacyHeaders: false,
});
