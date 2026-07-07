const express = require('express');
const router = express.Router();
const Issue = require('../models/Issue');
const Department = require('../models/Department');
const User = require('../models/User');

router.get('/overview', async (req, res) => {
  try {
    const [total, pending, inProgress, resolved, critical] = await Promise.all([
      Issue.countDocuments(),
      Issue.countDocuments({ status: 'pending' }),
      Issue.countDocuments({ status: 'in_progress' }),
      Issue.countDocuments({ status: 'resolved' }),
      Issue.countDocuments({ status: 'critical_neglect' })
    ]);

    const categoryStats = await Issue.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    const monthlyTrend = await Issue.aggregate([
      {
        $group: {
          _id: { month: { $month: '$createdAt' }, year: { $year: '$createdAt' } },
          count: { $sum: 1 },
          resolved: { $sum: { $cond: [{ $eq: ['$status', 'resolved'] }, 1, 0] } }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
      { $limit: 12 }
    ]);

    const avgResolutionTime = await Issue.aggregate([
      { $match: { status: 'resolved', resolvedAt: { $exists: true } } },
      {
        $project: {
          resolutionHours: {
            $divide: [{ $subtract: ['$resolvedAt', '$createdAt'] }, 3600000]
          }
        }
      },
      { $group: { _id: null, avg: { $avg: '$resolutionHours' } } }
    ]);

    res.json({
      overview: { total, pending, inProgress, resolved, critical },
      categoryStats,
      monthlyTrend,
      avgResolutionTime: avgResolutionTime[0]?.avg || 0
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/departments', async (req, res) => {
  try {
    const departments = await Department.find()
      .populate('head', 'name')
      .sort({ negligenceScore: -1 });
    
    const stats = await Promise.all(departments.map(async (dept) => {
      const issues = await Issue.find({ department: dept._id });
      const resolved = issues.filter(i => i.status === 'resolved').length;
      const pending = issues.filter(i => ['pending', 'escalated', 'critical_neglect'].includes(i.status)).length;
      const resolutionRate = issues.length ? Math.round((resolved / issues.length) * 100) : 0;
      return { ...dept.toObject(), issuesCount: issues.length, resolvedCount: resolved, pendingCount: pending, resolutionRate };
    }));

    res.json(stats);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/heatmap', async (req, res) => {
  try {
    const issues = await Issue.find({}, 'location.coordinates location.zone status priority category');
    res.json(issues);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/leaderboard', async (req, res) => {
  try {
    const topCitizens = await User.find({ role: 'citizen' })
      .sort({ points: -1 })
      .limit(10)
      .select('name points badges reportsCount');

    const topDepts = await Department.find()
      .sort({ performanceRating: -1 })
      .limit(5)
      .populate('head', 'name');

    res.json({ topCitizens, topDepts });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/predictive', async (req, res) => {
  try {
    const zoneRisk = await Issue.aggregate([
      { $match: { 'location.zone': { $exists: true } } },
      {
        $group: {
          _id: '$location.zone',
          total: { $sum: 1 },
          critical: { $sum: { $cond: [{ $eq: ['$priority', 'critical'] }, 1, 0] } },
          unresolved: { $sum: { $cond: [{ $in: ['$status', ['pending', 'escalated', 'critical_neglect']] }, 1, 0] } }
        }
      },
      { $addFields: { riskScore: { $add: ['$total', { $multiply: ['$critical', 3] }, { $multiply: ['$unresolved', 2] }] } } },
      { $sort: { riskScore: -1 } }
    ]);

    res.json({ zoneRisk });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
