import mongoose from 'mongoose';
import validator from 'validator';

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },

  email: {
    type: String,
    required: true,
    trim: true,
    lowercase: true,
    unique: true,
    validate: {
      validator: (v) => validator.isEmail(v),
      message: 'Invalid email format',
    },
  },

  phone: {
    type: String,
    required: true,
    trim: true,
    unique: true,
    // Consistent with frontend: allow +, digits, spaces, dashes, parentheses
    validate: {
      validator: (v) => /^[+0-9 ()-]{7,20}$/.test(v),
      message:
        'Phone must be 7–20 characters and can include digits, +, spaces, dashes, or parentheses',
    },
  },

  addr: { type: String, trim: true, maxlength: 300 },
  verified: { type: Boolean, default: false },
  otpHash: { type: String },
  otpExpiresAt: { type: Date },
}, { timestamps: true });

// Indexes for fast queries
UserSchema.index({ email: 1 }, { unique: true });
UserSchema.index({ phone: 1 }, { unique: true });
UserSchema.index({ name: 'text', email: 'text', phone: 'text' });

export const User = mongoose.model('User', UserSchema);
