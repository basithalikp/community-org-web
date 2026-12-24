const { config } = require('./config.cjs');

/**
 * Lightweight native security headers and optional CORS middleware.
 * Avoids extra dependencies and intentionally omits a restrictive CSP so
 * external image CDNs, hero videos, fonts, and registration iframes work cleanly.
 */
function securityAndCorsHeaders(req, res, next) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('X-DNS-Prefetch-Control', 'off');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');

  if (config.allowedOrigins.length > 0) {
    const requestOrigin = req.headers.origin;
    if (requestOrigin && (config.allowedOrigins.includes('*') || config.allowedOrigins.includes(requestOrigin))) {
      res.setHeader('Access-Control-Allow-Origin', config.allowedOrigins.includes('*') ? '*' : requestOrigin);
      res.setHeader('Vary', 'Origin');
      res.setHeader('Access-Control-Allow-Methods', 'GET, HEAD, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Accept');
    }
    if (req.method === 'OPTIONS') {
      res.status(204).end();
      return;
    }
  }

  next();
}

module.exports = { securityAndCorsHeaders };
