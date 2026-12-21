// CLI helper so you can create a login for each role without the admin API.
// Usage: node src/scripts/createUser.js <role> <name> <email> <password> [managerEmail]
// managerEmail is required for role "employee" (to set who approves their leave).
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { User } = require('../models/User');

async function main() {
  const [role, name, email, password, managerEmail] = process.argv.slice(2);

  if (!['admin', 'manager', 'employee'].includes(role)) {
    throw new Error('role must be admin, manager, or employee');
  }
  if (!name || !email || !password) {
    throw new Error('Usage: <role> <name> <email> <password> [managerEmail]');
  }
  if (password.length < 6) {
    throw new Error('password must be at least 6 characters');
  }
  if (role === 'employee' && !managerEmail) {
    throw new Error('an employee needs a managerEmail (the manager who approves their leave)');
  }

  await mongoose.connect(process.env.MONGODB_URI);

  let manager = null;
  if (managerEmail) {
    manager = await User.findOne({ email: managerEmail.toLowerCase() });
    if (!manager) {
      throw new Error(`no user found with email ${managerEmail}`);
    }
  }

  const passwordHash = await bcrypt.hash(password, 10);

  let user;
  try {
    user = await User.create({ name, email, passwordHash, role, manager: manager ? manager._id : null });
  } catch (err) {
    if (err.code === 11000) {
      throw new Error(`email already in use: ${email}`);
    }
    throw err;
  }

  console.log(`Created ${role}: ${user.email} (id ${user._id})`);
}

main()
  .catch((err) => {
    console.error('Failed:', err.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
