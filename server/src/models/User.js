const mongoose = require('mongoose');

const DEFAULT_LEAVE_BALANCES = { casual: 12, sick: 10, earned: 15 };

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: { type: String, required: true },
    role: {
      type: String,
      enum: ['employee', 'manager', 'admin'],
      required: true,
    },
    manager: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    leaveBalances: {
      casual: { type: Number, default: DEFAULT_LEAVE_BALANCES.casual },
      sick: { type: Number, default: DEFAULT_LEAVE_BALANCES.sick },
      earned: { type: Number, default: DEFAULT_LEAVE_BALANCES.earned },
    },
  },
  { timestamps: true }
);

const User = mongoose.model('User', userSchema);

module.exports = { User, DEFAULT_LEAVE_BALANCES };
