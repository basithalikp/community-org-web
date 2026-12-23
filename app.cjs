/**
 * Phusion Passenger (A2 Hosting cPanel) CommonJS Startup Bridge.
 *
 * Some cPanel Phusion Passenger versions invoke the configured startup file
 * via CommonJS `require()`. This tiny bridge delegates cleanly to the ESM
 * Express server entry point (`./server/index.js`).
 */
import('./server/index.js').catch((err) => {
  console.error('[passenger] Failed to start server:', err && err.message ? err.message : err);
  process.exit(1);
});
