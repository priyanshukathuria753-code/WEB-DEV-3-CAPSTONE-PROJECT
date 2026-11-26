const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const makeTokens = (user) => ({
  accessToken: jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '15m' }),
  refreshToken: jwt.sign({ id: user._id }, process.env.JWT_REFRESH_SECRET, { expiresIn: '7d' })
});

const userData = (u) => ({ id: u._id, name: u.name, email: u.email, role: u.role });

exports.register = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;
    if (!name || !email || !password) return res.status(400).json({ message: 'All fields are required' });
    if (password.length < 6) return res.status(400).json({ message: 'Password must be at least 6 characters' });

    // admin cannot be created from the register form
    const safeRole = role === 'manager' ? 'manager' : 'driver';
    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, password: hashed, role: safeRole });

    const tokens = makeTokens(user);
    user.refreshToken = tokens.refreshToken;
    await user.save();
    res.status(201).json({ ...tokens, user: userData(user) });
  } catch (err) { next(err); }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }
    const tokens = makeTokens(user);
    user.refreshToken = tokens.refreshToken;
    await user.save();
    res.json({ ...tokens, user: userData(user) });
  } catch (err) { next(err); }
};

// gives a new access token when the old one expires
exports.refresh = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) return res.status(401).json({ message: 'No refresh token' });
    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
    const user = await User.findById(decoded.id);
    if (!user || user.refreshToken !== refreshToken) {
      return res.status(401).json({ message: 'Invalid refresh token' });
    }
    const accessToken = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '15m' });
    res.json({ accessToken });
  } catch (err) { res.status(401).json({ message: 'Refresh token expired' }); }
};

exports.logout = async (req, res, next) => {
  try {
    req.user.refreshToken = '';
    await req.user.save();
    res.json({ message: 'Logged out' });
  } catch (err) { next(err); }
};
