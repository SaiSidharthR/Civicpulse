const mongoose = require('mongoose');

const escalationLogSchema = new mongoose.Schema({
  timestamp: { type: Date, default: Date.now },
  from: String,
  to: String,
  reason: String,
  automatedBy: { type: String, default: 'system' }
});

const commentSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  text: String,
  timestamp: { type: Date, default: Date.now },
  role: { type: String, enum: ['citizen', 'officer', 'admin'] }
});

const timelineSchema = new mongoose.Schema({
  status: String,
  timestamp: { type: Date, default: Date.now },
  actor: String,
  note: String
});

const issueSchema = new mongoose.Schema({
  issueId: { type: String, unique: true },
  title: { type: String, required: true },
  description: { type: String, required: true },
  category: {
    type: String,
    enum: ['pothole', 'garbage', 'streetlight', 'water_leak', 'sewage', 'encroachment', 'noise', 'traffic', 'other'],
    required: true
  },
  subCategory: String,
  status: {
    type: String,
    enum: ['pending', 'assigned', 'in_progress', 'escalated', 'resolved', 'closed', 'critical_neglect'],
    default: 'pending'
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'critical'],
    default: 'medium'
  },
  severity: { type: Number, min: 1, max: 10, default: 5 },
  location: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point'
    },
    coordinates: { type: [Number], default: [0, 0] }, // [lng, lat]
    address: String,
    ward: String,
    zone: String,
    city: String,
    pincode: String
  },
  images: [{
    url: String,
    publicId: String,
    type: { type: String, enum: ['before', 'after', 'evidence'], default: 'before' },
    uploadedAt: { type: Date, default: Date.now }
  }],
  aiAnalysis: {
    detectedCategory: String,
    confidence: Number,
    severity: Number,
    description: String,
    tags: [String],
    isFakeDetected: Boolean,
    fakeConfidence: Number
  },
  reporter: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  department: { type: mongoose.Schema.Types.ObjectId, ref: 'Department' },
  escalationLevel: { type: Number, default: 0 }, // 0=ward, 1=zone, 2=city, 3=state
  escalationHistory: [escalationLogSchema],
  comments: [commentSchema],
  timeline: [timelineSchema],
  votes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  voteCount: { type: Number, default: 0 },
  duplicateOf: { type: mongoose.Schema.Types.ObjectId, ref: 'Issue' },
  duplicateReporters: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  isDuplicate: { type: Boolean, default: false },
  tags: [String],
  verificationStatus: {
    type: String,
    enum: ['unverified', 'verified', 'rejected'],
    default: 'unverified'
  },
  resolutionProof: {
    image: String,
    note: String,
    verifiedAt: Date,
    verifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
  },
  lastEscalationAt: Date,
  nextEscalationAt: Date,
  resolvedAt: Date,
  closedAt: Date,
  rtigenerated: { type: Boolean, default: false },
  rtiGeneratedAt: Date
}, { timestamps: true });

issueSchema.index({ location: '2dsphere' });
issueSchema.index({ status: 1, createdAt: -1 });
issueSchema.index({ category: 1, status: 1 });
issueSchema.index({ reporter: 1 });

module.exports = mongoose.model('Issue', issueSchema);
