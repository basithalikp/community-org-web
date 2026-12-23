const fs = require('node:fs/promises');
const { config } = require('./config.cjs');
const { validateAndNormalizeData } = require('./validateData.cjs');

class DataSourceError extends Error {
  constructor(message, statusCode = 502) {
    super(message);
    this.name = 'DataSourceError';
    this.statusCode = statusCode;
  }
}

let remoteCache = {
  data: null,
  expiresAt: 0,
  loadedAt: null,
};

let inFlightRemotePromise = null;
let lastLocalLoadAt = null;

async function readLocalJson(filePath) {
  let rawText;
  try {
    rawText = await fs.readFile(filePath, 'utf8');
  } catch (err) {
    console.error(`[data] Failed to read local JSON file (${filePath}):`, err?.code || err?.message);
    throw new DataSourceError('Unable to read the configured data source file.', 503);
  }

  let parsed;
  try {
    parsed = JSON.parse(rawText);
  } catch (err) {
    console.error('[data] Local JSON file contains invalid JSON:', err?.message);
    throw new DataSourceError('Configured data source contains invalid JSON.', 502);
  }

  const { data, warnings } = validateAndNormalizeData(parsed);
  if (warnings.length > 0) {
    console.warn(`[data] Validation warnings (${warnings.length}):`, warnings.join(' | '));
  }
  lastLocalLoadAt = new Date().toISOString();
  return data;
}

async function fetchRemoteJson(url) {
  let response;
  try {
    response = await fetch(url, {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(config.fetchTimeoutMs),
    });
  } catch (err) {
    const isTimeout = err?.name === 'TimeoutError' || err?.name === 'AbortError';
    console.error('[data] Remote JSON fetch failed:', isTimeout ? 'timeout' : (err?.message || err));
    throw new DataSourceError('Unable to fetch data from the remote JSON source.', 502);
  }

  if (!response.ok) {
    console.error(`[data] Remote JSON source returned HTTP ${response.status}`);
    throw new DataSourceError('Remote JSON source returned an unsuccessful response.', 502);
  }

  let parsed;
  try {
    parsed = await response.json();
  } catch (err) {
    console.error('[data] Remote JSON response failed to parse:', err?.message);
    throw new DataSourceError('Remote JSON source returned invalid JSON.', 502);
  }

  const { data, warnings } = validateAndNormalizeData(parsed);
  if (warnings.length > 0) {
    console.warn(`[data] Validation warnings (${warnings.length}):`, warnings.join(' | '));
  }
  return data;
}

/**
 * Loads normalized site data according to DATA_SOURCE:
 * - Local files: NO caching (always read fresh on request).
 * - Remote HTTPS URLs: simple in-memory TTL cache (CACHE_TTL_MS).
 *   Returns 502/503 if remote fetch fails or returns malformed JSON.
 */
async function loadSiteData() {
  const { type, target } = config.dataSource;

  if (type === 'local') {
    return readLocalJson(target);
  }

  const now = Date.now();
  if (remoteCache.data && now < remoteCache.expiresAt) {
    return remoteCache.data;
  }

  if (!inFlightRemotePromise) {
    inFlightRemotePromise = fetchRemoteJson(target)
      .then((data) => {
        const fetchedAt = Date.now();
        remoteCache = {
          data,
          expiresAt: fetchedAt + config.cacheTtlMs,
          loadedAt: new Date(fetchedAt).toISOString(),
        };
        return data;
      })
      .finally(() => {
        inFlightRemotePromise = null;
      });
  }

  return inFlightRemotePromise;
}

function getDataSourceStatus() {
  const { type } = config.dataSource;
  if (type === 'local') {
    return {
      sourceType: 'local',
      cacheEnabled: false,
      lastLoadedAt: lastLocalLoadAt,
    };
  }
  const now = Date.now();
  return {
    sourceType: 'remote',
    cacheEnabled: true,
    cacheTtlMs: config.cacheTtlMs,
    cacheValid: Boolean(remoteCache.data && now < remoteCache.expiresAt),
    lastLoadedAt: remoteCache.loadedAt,
  };
}

module.exports = { DataSourceError, loadSiteData, getDataSourceStatus };
