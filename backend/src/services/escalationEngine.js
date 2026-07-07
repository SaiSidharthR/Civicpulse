const Issue = require('../models/Issue');
const Department = require('../models/Department');
const User = require('../models/User');

const ESCALATION_LEVELS = ['Ward Officer', 'Zone Officer', 'City Commissioner', 'State Authority'];
const ESCALATION_THRESHOLDS = [24, 72, 168]; // hours: 24h, 3d, 7d

async function runEscalationEngine(io) {
  try {
    const now = new Date();
    
    // Find issues that need escalation
    const issuesToEscalate = await Issue.find({
      status: { $nin: ['resolved', 'closed'] },
      nextEscalationAt: { $lte: now }
    }).populate('reporter', 'name email fcmToken').populate('department');

    let escalated = 0;

    for (const issue of issuesToEscalate) {
      const hoursOld = (now - issue.createdAt) / (1000 * 60 * 60);
      
      let newStatus = issue.status;
      let escalationNote = '';
      let shouldEscalate = false;

      if (hoursOld >= 168 && issue.escalationLevel < 3) {
        // 7 days - Critical Neglect + State escalation
        newStatus = 'critical_neglect';
        escalationNote = `CRITICAL: Issue unresolved for 7+ days. Escalated to ${ESCALATION_LEVELS[3]}`;
        issue.escalationLevel = 3;
        shouldEscalate = true;
        
        // Mark department negligence
        if (issue.department) {
          await Department.findByIdAndUpdate(issue.department._id, {
            $inc: { negligenceScore: 5 }
          });
        }
      } else if (hoursOld >= 72 && issue.escalationLevel < 2) {
        newStatus = 'escalated';
        escalationNote = `Issue unresolved for 72 hours. Escalated to ${ESCALATION_LEVELS[2]}`;
        issue.escalationLevel = 2;
        shouldEscalate = true;
      } else if (hoursOld >= 24 && issue.escalationLevel < 1) {
        newStatus = 'escalated';
        escalationNote = `Issue unresolved for 24 hours. Escalated to ${ESCALATION_LEVELS[1]}`;
        issue.escalationLevel = 1;
        shouldEscalate = true;
      }

      if (shouldEscalate) {
        const fromLevel = ESCALATION_LEVELS[issue.escalationLevel - 1] || 'Reporter';
        const toLevel = ESCALATION_LEVELS[issue.escalationLevel];

        issue.status = newStatus;
        issue.lastEscalationAt = now;
        issue.nextEscalationAt = new Date(now.getTime() + 24 * 60 * 60 * 1000);
        issue.escalationHistory.push({
          timestamp: now,
          from: fromLevel,
          to: toLevel,
          reason: escalationNote,
          automatedBy: 'escalation-engine'
        });
        issue.timeline.push({
          status: newStatus,
          actor: 'System',
          note: escalationNote,
          timestamp: now
        });

        await issue.save();
        escalated++;

        // Emit real-time escalation notification
        if (io) {
          io.emit('issue_escalated', {
            issueId: issue._id,
            issueTitle: issue.title,
            escalationLevel: issue.escalationLevel,
            toLevel,
            note: escalationNote
          });
        }

        console.log(`⚠️ Escalated: ${issue.issueId} → ${toLevel}`);
      }
    }

    // Award badges to top reporters
    const topReporters = await User.find({ role: 'citizen', reportsCount: { $gte: 5 } });
    for (const user of topReporters) {
      if (!user.badges.includes('civic_champion') && user.reportsCount >= 5) {
        user.badges.push('civic_champion');
        await user.save();
      }
      if (!user.badges.includes('issue_hunter') && user.reportsCount >= 20) {
        user.badges.push('issue_hunter');
        await user.save();
      }
    }

    console.log(`✅ Escalation engine: ${escalated} issues escalated`);
    return escalated;
  } catch (err) {
    console.error('Escalation engine error:', err);
    return 0;
  }
}

module.exports = { runEscalationEngine };
