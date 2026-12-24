const path = require('node:path');

const PROJECT_ROOT = path.resolve(__dirname, '..');
const DIST_DIR = path.join(PROJECT_ROOT, 'dist');

function parsePositiveInt(raw, fallback) {
  if (raw === undefined || raw === null || raw === '') return fallback;
  const parsed = Number.parseInt(String(raw), 10);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback;
}

function resolvePort(raw, fallback) {
  if (raw === undefined || raw === null) return fallback;
  const trimmed = String(raw).trim();
  if (!trimmed) return fallback;
  // Pass through numeric ports as integers and preserve Unix socket paths / named pipes verbatim
  if (/^\d+$/.test(trimmed)) {
    return Number.parseInt(trimmed, 10);
  }
  return trimmed;
}

function resolveDataSource(raw) {
  const value = (raw || './data/site-data.example.json').trim();
  if (/^https?:\/\//i.test(value)) {
    return { type: 'remote', target: value };
  }
  return {
    type: 'local',
    target: path.isAbsolute(value) ? value : path.resolve(PROJECT_ROOT, value),
  };
}

function parseAllowedOrigins(raw) {
  if (!raw || !raw.trim()) return [];
  return raw
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
}

const config = {
  nodeEnv: process.env.NODE_ENV || 'development',
  isProduction: process.env.NODE_ENV === 'production',
  port: resolvePort(process.env.PORT, 3000),
  dataSource: resolveDataSource(process.env.DATA_SOURCE),
  cacheTtlMs: parsePositiveInt(process.env.CACHE_TTL_MS, 5 * 60 * 1000),
  fetchTimeoutMs: parsePositiveInt(process.env.FETCH_TIMEOUT_MS, 8000),
  allowedOrigins: parseAllowedOrigins(process.env.ALLOWED_ORIGIN),
};

module.exports = { PROJECT_ROOT, DIST_DIR, config };
