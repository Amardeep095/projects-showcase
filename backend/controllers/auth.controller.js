import { asyncHandler } from '../middleware/error.middleware.js';

// 🔐 Cookie config (FINAL - production safe)
function cookieOptions() {
  return {
    httpOnly: true,
    secure: true,        // required for HTTPS (Render)
    sameSite: 'none',    // required for Vercel → Render
    path: '/',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  };
}

// 🔑 Simple token generator
function makeToken(password) {
  return Buffer.from(`folio-admin:${password}`).toString('base64');
}

// ✅ LOGIN
export const login = asyncHandler(async (req, res) => {
  const { password } = req.body;

  if (!password || typeof password !== 'string') {
    return res.status(400).json({ error: 'Password is required' });
  }

  const adminPassword = process.env.ADMIN_PASSWORD;
  if (!adminPassword) {
    return res.status(500).json({ error: 'ADMIN_PASSWORD is not set on the server' });
  }

  if (password.trim() !== adminPassword.trim()) {
    return res.status(401).json({ error: 'Incorrect password' });
  }

  const token = makeToken(adminPassword);

  // 🍪 Set cookie
  res.cookie('admin_token', token, cookieOptions());

  return res.status(200).json({ success: true });
});

// 🚪 LOGOUT
export const logout = asyncHandler(async (_req, res) => {
  // Clear cookie (same options required)
  res.clearCookie('admin_token', cookieOptions());

  return res.status(200).json({ success: true });
});

// 🔍 VERIFY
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