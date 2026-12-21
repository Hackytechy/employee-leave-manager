const bcrypt = require('bcryptjs');
const { User } = require('../models/User');
const { ApiError } = require('../utils/ApiError');
const { asyncHandler } = require('../utils/asyncHandler');
const { toPublicUser } = require('./auth.controller');

const createUser = asyncHandler(async (req, res) => {
  const { name, email, password, role, manager } = req.validated.body;

  if (manager) {
    const managerUser = await User.findById(manager);
    if (!managerUser) {
      throw new ApiError(404, 'Manager not found');
    }
  }

  const passwordHash = await bcrypt.hash(password, 10);

  let user;
  try {
    user = await User.create({ name, email, passwordHash, role, manager: manager || null });
  } catch (err) {
    if (err.code === 11000) {
      throw new ApiError(409, 'Email already in use');
    }
    throw err;
  }

  res.status(201).json({ user: toPublicUser(user) });
});

const listUsers = asyncHandler(async (req, res) => {
  const { role, manager } = req.validated.query;
  const filter = { ...(role ? { role } : {}), ...(manager ? { manager } : {}) };
  const users = await User.find(filter).sort({ createdAt: -1 });
  res.json({ users: users.map(toPublicUser) });
});

const me = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id);
  if (!user) {
    throw new ApiError(404, 'User not found');
  }
  res.json({ user: toPublicUser(user) });
});

const updateUser = asyncHandler(async (req, res) => {
  const { role, manager } = req.validated.body;
  const user = await User.findById(req.validated.params.id);
  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  if (manager !== undefined) {
    if (manager !== null) {
      const managerUser = await User.findById(manager);
      if (!managerUser) {
        throw new ApiError(404, 'Manager not found');
      }
    }
    user.manager = manager;
  }
  if (role !== undefined) {
    user.role = role;
  }

  await user.save();
  res.json({ user: toPublicUser(user) });
});

module.exports = { createUser, listUsers, me, updateUser };
