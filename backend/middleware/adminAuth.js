const Admin = require('../models/Admin');

async function requireAdmin(req, res, next) {
  const [scheme, encoded] = (req.headers.authorization || '').split(' ');
  if (scheme !== 'Basic' || !encoded) {
    return res.status(401).json({ error: 'Admin login required.' });
  }

  let credentials;
  try {
    credentials = atob(encoded);
  } catch {
    return res.status(401).json({ error: 'Admin login required.' });
  }

  const separator = credentials.indexOf(':');
  if (separator < 0) return res.status(401).json({ error: 'Admin login required.' });

  const admin = await Admin.findOne({
    username: credentials.slice(0, separator),
    password: credentials.slice(separator + 1)
  }).select('_id').lean();
  if (!admin) return res.status(401).json({ error: 'Admin login required.' });

  next();
}

module.exports = requireAdmin;
