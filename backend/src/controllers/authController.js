const jwt = require('jsonwebtoken');
const User = require('../models/User');
const {
  DEMO_EMAIL,
  DEMO_PASSWORD,
  seedDemoWorkspace,
} = require('../utils/seedDemoUser');

const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

/**
 * POST /api/auth/register
 */
const register = async (req, res) => {
  const { name, email, password, role } = req.body;

  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    res.status(409);
    throw new Error('An account with this email already exists');
  }

  const user = await User.create({
    name,
    email,
    password,
    ...(role ? { role } : {}),
  });

  res.status(201).json({
    token: generateToken(user._id),
    user: user.toSafeObject(),
  });
};

/**
 * POST /api/auth/login
 */
const login = async (req, res) => {
  const { email, password } = req.body;
  const normalizedEmail = email.toLowerCase();

  let user = await User.findOne({ email: normalizedEmail }).select('+password');

  // Auto-provision the demo workspace on a fresh database (e.g., new MongoDB Atlas cluster)
  if (!user && normalizedEmail === DEMO_EMAIL && password === DEMO_PASSWORD) {
    await seedDemoWorkspace({ resetExisting: false });
    user = await User.findOne({ email: normalizedEmail }).select('+password');
  }

  if (!user || !(await user.matchPassword(password))) {
    res.status(401);
    throw new Error('Invalid email or password');
  }

  res.json({
    token: generateToken(user._id),
    user: user.toSafeObject(),
  });
};

/**
 * GET /api/auth/me
 */
const getMe = async (req, res) => {
  res.json({ user: req.user.toSafeObject() });
};

/**
 * PUT /api/auth/profile
 */
const updateProfile = async (req, res) => {
  const { name, role, bio, avatarColor, preferences } = req.body;

  const user = await User.findById(req.user._id);
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  if (name !== undefined) user.name = name;
  if (role !== undefined) user.role = role;
  if (bio !== undefined) user.bio = bio;
  if (avatarColor !== undefined) user.avatarColor = avatarColor;
  if (preferences !== undefined) {
    user.preferences = {
      ...user.preferences.toObject?.(),
      ...user.preferences,
      ...preferences,
    };
  }

  await user.save();
  res.json({ user: user.toSafeObject() });
};

/**
 * PUT /api/auth/password
 */
const updatePassword = async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  const user = await User.findById(req.user._id).select('+password');
  if (!user || !(await user.matchPassword(currentPassword))) {
    res.status(401);
    throw new Error('Current password is incorrect');
  }

  user.password = newPassword;
  await user.save();
  res.json({ message: 'Password updated successfully' });
};

module.exports = {
  register,
  login,
  getMe,
  updateProfile,
  updatePassword,
};
