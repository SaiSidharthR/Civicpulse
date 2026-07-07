const mongoose = require('mongoose');

const departmentSchema = new mongoose.Schema({
  name: { type: String, required: true },
  code: { type: String, unique: true },
  description: String,
  head: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  officers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  categories: [String], // which issue categories they handle
  zone: String,
  contactEmail: String,
  contactPhone: String,
  totalIssues: { type: Number, default: 0 },
  resolvedIssues: { type: Number, default: 0 },
  pendingIssues: { type: Number, default: 0 },
  avgResolutionTime: { type: Number, default: 0 }, // hours
  negligenceScore: { type: Number, default: 0 },
  performanceRating: { type: Number, default: 5.0 },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.model('Department', departmentSchema);
