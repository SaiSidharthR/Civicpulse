const express = require('express');
const router = express.Router();
const Issue = require('../models/Issue');
const User = require('../models/User');
const Department = require('../models/Department');
const auth = require('../middleware/auth');
const { analyzeImage, detectDuplicate } = require('../services/aiService');
const { v4: uuidv4 } = require('uuid');

// Get all issues (with filters)
router.get('/', async (req, res) => {
  try {
    const { status, category, priority, zone, page = 1, limit = 20, lat, lng, radius = 5000 } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (category) filter.category = category;
    if (priority) filter.priority = priority;
    if (zone) filter['location.zone'] = zone;

    if (lat && lng) {
      filter.location = {
        $near: {
          $geometry: { type: 'Point', coordinates: [parseFloat(lng), parseFloat(lat)] },
          $maxDistance: parseInt(radius)
        }
      };
    }

    const total = await Issue.countDocuments(filter);
    const issues = await Issue.find(filter)
      .populate('reporter', 'name avatar')
      .populate('assignedTo', 'name')
      .populate('department', 'name')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    res.json({ issues, total, page: parseInt(page), pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get single issue
router.get('/:id', async (req, res) => {
  try {
    const issue = await Issue.findById(req.params.id)
      .populate('reporter', 'name avatar email phone')
      .populate('assignedTo', 'name email')
      .populate('department', 'name contactEmail')
      .populate('comments.user', 'name role');
    if (!issue) return res.status(404).json({ message: 'Issue not found' });
    res.json(issue);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Create new issue
router.post('/', auth, async (req, res) => {
  try {
    const { title, description, category, location, images } = req.body;
    const issueId = `CP-${Date.now().toString(36).toUpperCase()}`;

    // Find relevant department
    const department = await Department.findOne({ categories: { $in: [category] }, isActive: true });

    // AI Analysis (if image provided)
    let aiAnalysis = null;
    if (images && images.length > 0) {
      aiAnalysis = await analyzeImage(images[0].url, description);
    }

    // Check for duplicates
    const nearbyIssues = await Issue.find({
      category,
      status: { $nin: ['resolved', 'closed'] },
      location: {
        $near: {
          $geometry: { type: 'Point', coordinates: [location.coordinates[0], location.coordinates[1]] },
          $maxDistance: 100
        }
      }
    });

    let duplicateOf = null;
    if (nearbyIssues.length > 0) {
      duplicateOf = nearbyIssues[0]._id;
      nearbyIssues[0].duplicateReporters.push(req.user._id);
      nearbyIssues[0].voteCount += 1;
      await nearbyIssues[0].save();
    }

    const priority = aiAnalysis ? 
      (aiAnalysis.severity >= 8 ? 'critical' : aiAnalysis.severity >= 6 ? 'high' : aiAnalysis.severity >= 4 ? 'medium' : 'low') 
      : 'medium';

    const now = new Date();
    const nextEscalation = new Date(now.getTime() + 24 * 60 * 60 * 1000);

    const issue = await Issue.create({
      issueId,
      title,
      description,
      category,
      location,
      images: images || [],
      aiAnalysis,
      reporter: req.user._id,
      department: department?._id,
      priority,
      severity: aiAnalysis?.severity || 5,
      isDuplicate: !!duplicateOf,
      duplicateOf,
      nextEscalationAt: nextEscalation,
      timeline: [{ status: 'pending', actor: req.user.name, note: 'Issue reported by citizen' }]
    });

    // Update reporter stats
    await User.findByIdAndUpdate(req.user._id, { $inc: { reportsCount: 1, points: 10 } });
    if (department) await Department.findByIdAndUpdate(department._id, { $inc: { totalIssues: 1, pendingIssues: 1 } });

    // Emit real-time event
    req.app.get('io').emit('new_issue', { issue, location });

    res.status(201).json({ issue, message: duplicateOf ? 'Issue linked to existing report' : 'Issue reported successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update issue status
router.patch('/:id/status', auth, async (req, res) => {
  try {
    const { status, note } = req.body;
    const issue = await Issue.findById(req.params.id);
    if (!issue) return res.status(404).json({ message: 'Issue not found' });

    const oldStatus = issue.status;
    issue.status = status;
    issue.timeline.push({ status, actor: req.user.name, note });

    if (status === 'resolved') {
      issue.resolvedAt = new Date();
      await User.findByIdAndUpdate(issue.reporter, { $inc: { points: 20 } });
      if (issue.department) {
        await Department.findByIdAndUpdate(issue.department, {
          $inc: { resolvedIssues: 1, pendingIssues: -1 }
        });
      }
    }

    await issue.save();
    req.app.get('io').emit('issue_updated', { issueId: issue._id, status, oldStatus });
    res.json(issue);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Vote on issue
router.post('/:id/vote', auth, async (req, res) => {
  try {
    const issue = await Issue.findById(req.params.id);
    const userId = req.user._id;
    const hasVoted = issue.votes.includes(userId);
    if (hasVoted) {
      issue.votes.pull(userId);
      issue.voteCount = Math.max(0, issue.voteCount - 1);
    } else {
      issue.votes.push(userId);
      issue.voteCount += 1;
      if (issue.voteCount >= 10 && issue.priority === 'medium') issue.priority = 'high';
      if (issue.voteCount >= 25) issue.priority = 'critical';
    }
    await issue.save();
    res.json({ voteCount: issue.voteCount, hasVoted: !hasVoted });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Add comment
router.post('/:id/comment', auth, async (req, res) => {
  try {
    const issue = await Issue.findById(req.params.id);
    issue.comments.push({ user: req.user._id, text: req.body.text, role: req.user.role });
    await issue.save();
    res.json(issue.comments[issue.comments.length - 1]);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Upload resolution proof
router.post('/:id/resolve-proof', auth, async (req, res) => {
  try {
    const { image, note } = req.body;
    const issue = await Issue.findById(req.params.id);
    issue.resolutionProof = { image, note, verifiedAt: new Date(), verifiedBy: req.user._id };
    issue.status = 'resolved';
    issue.resolvedAt = new Date();
    issue.timeline.push({ status: 'resolved', actor: req.user.name, note: 'Resolution proof uploaded' });
    await issue.save();
    res.json(issue);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Generate RTI
router.get('/:id/rti', auth, async (req, res) => {
  try {
    const issue = await Issue.findById(req.params.id).populate('reporter department');
    const daysSinceReport = Math.floor((Date.now() - issue.createdAt) / (1000 * 60 * 60 * 24));
    
    const rtiData = {
      applicationNumber: `RTI-${issue.issueId}`,
      date: new Date().toLocaleDateString('en-IN'),
      applicantName: issue.reporter.name,
      subject: `Right to Information - Civic Issue #${issue.issueId}`,
      issueTitle: issue.title,
      issueCategory: issue.category,
      location: issue.location.address,
      reportedOn: issue.createdAt.toLocaleDateString('en-IN'),
      daysPending: daysSinceReport,
      escalationLevel: issue.escalationLevel,
      department: issue.department?.name || 'Municipal Corporation',
      questions: [
        `What action has been taken on complaint #${issue.issueId} filed on ${issue.createdAt.toLocaleDateString('en-IN')}?`,
        `Who is the designated officer responsible for resolution?`,
        `What is the expected resolution timeline?`,
        `Why has the issue remained unresolved for ${daysSinceReport} days?`,
        `What budget/resources have been allocated for resolution?`
      ]
    };

    issue.rtigenerated = true;
    issue.rtiGeneratedAt = new Date();
    await issue.save();

    res.json(rtiData);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Assign issue to officer
router.patch('/:id/assign', auth, async (req, res) => {
  try {
    const { officerId } = req.body;
    const issue = await Issue.findByIdAndUpdate(req.params.id, {
      assignedTo: officerId,
      status: 'assigned',
      $push: { timeline: { status: 'assigned', actor: req.user.name, note: `Assigned to officer` } }
    }, { new: true }).populate('assignedTo', 'name email');
    res.json(issue);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
