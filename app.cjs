/**
 * Phusion Passenger / LiteSpeed (A2 Hosting cPanel) CommonJS Startup Entry.
 *
 * Synchronously loads the CommonJS Express server so LiteSpeed's lsnode.js
 * launcher works reliably without dynamic import().
 */
module.exports = require('./server/index.cjs');
