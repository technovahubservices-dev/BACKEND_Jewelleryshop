const mongoose = require('mongoose');

const adminPasswordChangeSchema = mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      default: '',
    },
    password: {
      type: String,
      required: true,
    },
    changedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    collection: 'admin_password_changes',
    timestamps: true,
  }
);

module.exports = mongoose.model('AdminPasswordChange', adminPasswordChangeSchema);
