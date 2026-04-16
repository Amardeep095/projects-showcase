import { asyncHandler } from '../middleware/error.middleware.js';

// Single source of truth for cookie config
function cookieOptions(isProd) {
  return {
    httpOnly: true,
    secure: isProd,
    // Cross-site cookies (Vercel → Render) REQUIRE sameSite=none + secure=true
    // For local dev (same origin via proxy), lax works fine
    sameSite: isProd ? 'none' : 'lax',
    path: '/',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  };
}

// Simple deterministic token — never changes unless password changes
function makeToken(password) {
  return Buffer.from(`folio-admin:${password}`).toString('base64');
}

export const login = asyncHandler(async (req, res) => {
  const { password } = req.body;

  if (!password || typeof password !== 'string') {
    return res.status(400).json({ error: 'Password is required' });
  }

  const adminPassword = process.env.ADMIN_PASSWORD;
  if (!adminPassword) {
    return res.status(500).json({ error: 'ADMIN_PASSWORD is not set on the server' });
  }

  // Trim both sides to avoid accidental whitespace issues
  if (password.trim() !== adminPassword.trim()) {
    return res.status(401).json({ error: 'Incorrect password' });
  }

  const isProd = process.env.NODE_ENV === 'production';
  const token = makeToken(adminPassword);

  res.cookie('admin_token', token, cookieOptions(isProd));
  return res.status(200).json({ success: true });
});

export const logout = asyncHandler(async (_req, res) => {
  const isProd = process.env.NODE_ENV === 'production';
  // Must pass same options (especially sameSite + secure) to clear properly
  res.clearCookie('admin_token', { ...cookieOptions(isProd), maxAge: 0 });
  return res.status(200).json({ success: true });
});

export const verify = asyncHandler(async (req, res) => {
  const token = req.cookies?.admin_token;
  const adminPassword = process.env.ADMIN_PASSWORD;

  if (!token || !adminPassword) {
    return res.status(401).json({ authenticated: false });
  }

  const expected = makeToken(adminPassword);
  if (token === expected) {
    return res.status(200).json({ authenticated: true });
  }

  return res.status(401).json({ authenticated: false });
});
