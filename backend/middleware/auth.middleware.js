function makeToken(password) {
  return Buffer.from(`folio-admin:${password}`).toString('base64');
}

export const requireAdmin = (req, res, next) => {
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (!adminPassword) {
    return res.status(500).json({ error: 'Server misconfigured — ADMIN_PASSWORD not set' });
  }

  // Accept token from cookie (browser) OR Authorization header (API clients)
  const token =
    req.cookies?.admin_token ||
    req.headers?.authorization?.replace('Bearer ', '').trim();

  if (!token) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  if (token !== makeToken(adminPassword)) {
    return res.status(401).json({ error: 'Invalid or expired session' });
  }

  next();
};
