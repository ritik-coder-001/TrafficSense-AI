const jwt = require('jsonwebtoken');

module.exports = function(req, res, next) {
  // Check for token in multiple headers or query params
  let token = req.header('Authorization');
  if (token && token.startsWith('Bearer ')) {
    token = token.slice(7, token.length);
  } else if (req.header('x-auth-token')) {
    token = req.header('x-auth-token');
  } else if (req.query.token) {
    token = req.query.token;
  }

  // Debug log (optional but helpful for troubleshooting)
  // console.log('Incoming Auth Header:', req.header('Authorization') || req.header('x-auth-token'));

  if (!token) {
    return res.status(401).json({ message: 'No token, authorization denied' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded.user;
    next();
  } catch (err) {
    console.error('JWT Verification Error:', err.message);
    res.status(401).json({ message: 'Token is not valid or expired' });
  }
};
