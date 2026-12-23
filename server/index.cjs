const fs = require('node:fs');
const path = require('node:path');
const express = require('express');
const { config, DIST_DIR } = require('./config.cjs');
const { DataSourceError, getDataSourceStatus, loadSiteData } = require('./dataLoader.cjs');
const { securityAndCorsHeaders } = require('./headers.cjs');

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);

app.use(securityAndCorsHeaders);

function setApiCacheHeader(res) {
  if (config.dataSource.type === 'local') {
    res.setHeader('Cache-Control', 'no-store');
    return;
  }
  const maxAgeSec = Math.max(0, Math.floor(config.cacheTtlMs / 1000));
  res.setHeader('Cache-Control', `public, max-age=${maxAgeSec}`);
}

function asyncHandler(handler) {
  return (req, res, next) => {
    Promise.resolve(handler(req, res, next)).catch(next);
  };
}

// Health check endpoint (always responds even if remote data is temporarily unreachable)
app.get('/api/health', asyncHandler(async (_req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  let dataLoaded = false;
  let dataError = null;
  try {
    await loadSiteData();
    dataLoaded = true;
  } catch (err) {
    dataError = err instanceof DataSourceError ? err.message : 'Data source unavailable.';
  }

  const statusCode = dataLoaded ? 200 : 503;
  res.status(statusCode).json({
    status: dataLoaded ? 'ok' : 'degraded',
    dataLoaded,
    ...(dataError ? { error: dataError } : {}),
    ...getDataSourceStatus(),
    timestamp: new Date().toISOString(),
  });
}));

// Combined bootstrap endpoint for zero redundant round-trips on initial SPA load
app.get('/api/bootstrap', asyncHandler(async (_req, res) => {
  const data = await loadSiteData();
  setApiCacheHeader(res);
  res.json(data);
}));

// Individual read-only resource endpoints
app.get('/api/site', asyncHandler(async (_req, res) => {
  const data = await loadSiteData();
  setApiCacheHeader(res);
  res.json({
    siteConfig: data.siteConfig,
    navLinks: data.navLinks,
    socialLinks: data.socialLinks,
  });
}));

app.get('/api/navigation', asyncHandler(async (_req, res) => {
  const data = await loadSiteData();
  setApiCacheHeader(res);
  res.json({ navLinks: data.navLinks });
}));

app.get('/api/highlights', asyncHandler(async (_req, res) => {
  const data = await loadSiteData();
  setApiCacheHeader(res);
  res.json({
    topHighlight: data.topHighlight,
    benefits: data.benefits,
  });
}));

app.get('/api/events', asyncHandler(async (_req, res) => {
  const data = await loadSiteData();
  setApiCacheHeader(res);
  res.json({
    upcomingEvents: data.upcomingEvents,
    pastEvents: data.pastEvents,
  });
}));

app.get('/api/team', asyncHandler(async (_req, res) => {
  const data = await loadSiteData();
  setApiCacheHeader(res);
  res.json({
    teamCategories: data.teamCategories,
    teamMembers: data.teamMembers,
  });
}));

app.get('/api/contacts', asyncHandler(async (_req, res) => {
  const data = await loadSiteData();
  setApiCacheHeader(res);
  res.json({
    contactPersons: data.contactPersons,
  });
}));

// Unmatched /api routes always return JSON 404
app.all('/api', (_req, res) => {
  res.status(404).json({ error: 'API endpoint not found.' });
});
app.all('/api/{*splat}', (_req, res) => {
  res.status(404).json({ error: 'API endpoint not found.' });
});

// Serve pre-built React production bundle
const indexHtmlPath = path.join(DIST_DIR, 'index.html');
const hasDistBuild = () => fs.existsSync(indexHtmlPath);

app.use(
  '/assets',
  express.static(path.join(DIST_DIR, 'assets'), {
    immutable: true,
    maxAge: '1y',
    fallthrough: true,
  }),
);

app.use(
  express.static(DIST_DIR, {
    index: false,
    maxAge: '1h',
    fallthrough: true,
  }),
);

// SPA catch-all fallback for clean history-mode routes (/events, /team, /about, etc.)
app.get('/{*splat}', (req, res, next) => {
  if (req.path.startsWith('/api')) {
    res.status(404).json({ error: 'API endpoint not found.' });
    return;
  }
  if (!hasDistBuild()) {
    res.status(503).json({
      error: 'Frontend build not found. Run "npm run build" to generate dist/.',
    });
    return;
  }
  res.setHeader('Cache-Control', 'no-cache');
  res.sendFile(indexHtmlPath, (err) => {
    if (err) next(err);
  });
});

// Centralized error handler (never leaks stack traces or internal paths)
app.use((err, _req, res, _next) => {
  const statusCode = err instanceof DataSourceError ? err.statusCode : 500;
  const message = err instanceof DataSourceError ? err.message : 'An unexpected server error occurred.';
  if (statusCode >= 500) {
    console.error(`[server] HTTP ${statusCode}:`, err?.message || err);
  }
  res.status(statusCode).json({ error: message });
});

app.listen(config.port, () => {
  console.log(
    `[server] Listening on port ${config.port} (${config.nodeEnv}) | data source: ${config.dataSource.type}`,
  );
});

module.exports = app;
