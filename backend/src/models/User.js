const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  phone: String,
  password: { type: String, required: true },
  role: {
    type: String,
    enum: ['citizen', 'officer', 'admin', 'super_admin'],
    default: 'citizen'
  },
  department: { type: mongoose.Schema.Types.ObjectId, ref: 'Department' },
  zone: String,
  ward: String,
  avatar: String,
  points: { type: Number, default: 0 },
  badges: [String],
  reportsCount: { type: Number, default: 0 },
  resolvedCount: { type: Number, default: 0 },
  isActive: { type: Boolean, default: true },
  fcmToken: String,
  negligenceScore: { type: Number, default: 0 }, // for officers
  avgResolutionTime: { type: Number, default: 0 }, // hours
  lastLogin: Date
}, { timestamps: true });

userSchema.pre('save', async function(next) {
  if (this.isModified('password')) {
    this.password = await bcrypt.hash(this.password, 12);
  }
  next();
});

userSchema.methods.comparePassword = function(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
