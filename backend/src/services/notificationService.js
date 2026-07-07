const admin = require('firebase-admin');

// Firebase notification service
// In production, initialize with your service account
let firebaseInitialized = false;

async function sendPushNotification(fcmToken, title, body, data = {}) {
  if (!process.env.FIREBASE_SERVER_KEY || !fcmToken) {
    console.log(`[MOCK NOTIFICATION] To: ${fcmToken}\nTitle: ${title}\nBody: ${body}`);
    return { success: true, mock: true };
  }

  try {
    const response = await fetch('https://fcm.googleapis.com/fcm/send', {
      method: 'POST',
      headers: {
        'Authorization': `key=${process.env.FIREBASE_SERVER_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        to: fcmToken,
        notification: { title, body, icon: '/favicon.svg', click_action: 'https://civicpulse.app' },
        data
      })
    });
    return await response.json();
  } catch (err) {
    console.error('Push notification failed:', err);
    return { success: false, error: err.message };
  }
}

async function notifyEscalation(issue, newLevel, officerToken) {
  const levels = ['Ward Officer', 'Zone Officer', 'City Commissioner', 'State Authority'];
  return sendPushNotification(
    officerToken,
    `⚡ Issue Escalated to ${levels[newLevel]}`,
    `"${issue.title}" has been escalated after ${newLevel === 1 ? '24' : newLevel === 2 ? '72' : '168'} hours`,
    { issueId: issue._id.toString(), type: 'escalation', level: newLevel.toString() }
  );
}

async function notifyStatusUpdate(reporterToken, issue, newStatus) {
  const statusMessages = {
    assigned: { emoji: '📋', msg: 'Your issue has been assigned to an officer' },
    in_progress: { emoji: '🔄', msg: 'Work has started on your issue' },
    resolved: { emoji: '✅', msg: 'Your issue has been resolved! +20 points' },
    escalated: { emoji: '⚡', msg: 'Your issue has been escalated to higher authority' },
    critical_neglect: { emoji: '🚨', msg: 'Your issue is marked Critical Neglect — escalated to State' }
  };
  const msg = statusMessages[newStatus];
  if (!msg) return;
  return sendPushNotification(
    reporterToken,
    `${msg.emoji} Issue Update: ${issue.title}`,
    msg.msg,
    { issueId: issue._id.toString(), type: 'status_update', status: newStatus }
  );
}

module.exports = { sendPushNotification, notifyEscalation, notifyStatusUpdate };
