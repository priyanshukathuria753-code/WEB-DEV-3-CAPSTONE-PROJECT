const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { type: String, required: [true, 'Name is required'], trim: true },
  email: { type: String, required: [true, 'Email is required'], unique: true, lowercase: true }, // unique = index
  password: { type: String, required: true },
  role: { type: String, enum: ['driver', 'manager', 'admin'], default: 'driver' },
  refreshToken: { type: String, default: '' }
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
