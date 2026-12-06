import {
  ADMIN_COOKIE_NAME,
  createAdminSessionCookieValue,
  timingSafeEqualStrings,
  verifyAdminSession,
} from '../lib/serverBookingUtils.js';

function buildCookieHeader(value, maxAgeSeconds, req) {
  const isHttps =
    req?.headers?.['x-forwarded-proto'] === 'https' || process.env.NODE_ENV === 'production';
  const parts = [
    `${ADMIN_COOKIE_NAME}=${encodeURIComponent(value)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${maxAgeSeconds}`,
  ];
  if (isHttps) {
    parts.push('Secure');
  }
  return parts.join('; ');
}

export default async function handler(req, res) {
  if (req.method === 'GET') {
    const session = verifyAdminSession(req);
    return res.status(200).json({
      configured: session.configured,
      authenticated: session.authenticated,
    });
  }

  if (req.method === 'POST') {
    const expectedPassword = process.env.ADMIN_PASSWORD;
    const sessionSecret = process.env.ADMIN_SESSION_SECRET || process.env.BOOKING_ACTION_SECRET;

    if (!expectedPassword || !sessionSecret) {
      return res.status(503).json({
        error:
          'Admin authentication is not configured. Please set ADMIN_PASSWORD and ADMIN_SESSION_SECRET on the server.',
      });
    }

    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
    const password = String(body.password || '');

    if (!password || !timingSafeEqualStrings(password, expectedPassword)) {
      return res.status(401).json({ error: 'Invalid admin password.' });
    }

    const cookieVal = createAdminSessionCookieValue(24);
    res.setHeader('Set-Cookie', buildCookieHeader(cookieVal, 24 * 60 * 60, req));
    return res.status(200).json({ authenticated: true });
  }

  if (req.method === 'DELETE') {
    res.setHeader('Set-Cookie', buildCookieHeader('', 0, req));
    return res.status(200).json({ authenticated: false });
  }

  res.setHeader('Allow', 'GET, POST, DELETE');
  return res.status(405).json({ error: 'Method not allowed.' });
}
