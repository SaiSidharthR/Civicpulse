require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Department = require('./models/Department');
const Issue = require('./models/Issue');

const MONGO_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/civic-pulse';

const departments = [
  { name: 'Roads & Infrastructure', code: 'ROADS', categories: ['pothole', 'encroachment', 'traffic'], contactEmail: 'roads@civic.gov' },
  { name: 'Solid Waste Management', code: 'SWM', categories: ['garbage'], contactEmail: 'swm@civic.gov' },
  { name: 'Water & Sewage Board', code: 'WSB', categories: ['water_leak', 'sewage'], contactEmail: 'wsb@civic.gov' },
  { name: 'Electricity Department', code: 'ELEC', categories: ['streetlight'], contactEmail: 'elec@civic.gov' },
  { name: 'Noise Control Cell', code: 'NCC', categories: ['noise', 'other'], contactEmail: 'ncc@civic.gov' }
];

const sampleIssues = [
  { title: 'Large pothole on MG Road', category: 'pothole', status: 'pending', priority: 'critical', coordinates: [80.2707, 13.0827], address: 'MG Road, Zone A', severity: 9, voteCount: 34 },
  { title: 'Garbage overflowing near school', category: 'garbage', status: 'in_progress', priority: 'high', coordinates: [80.2500, 13.0700], address: 'School Street, Zone B', severity: 7, voteCount: 18 },
  { title: 'Streetlight not working for 3 weeks', category: 'streetlight', status: 'escalated', priority: 'high', coordinates: [80.2600, 13.0900], address: 'Park Avenue, Zone A', severity: 6, voteCount: 12 },
  { title: 'Water pipeline burst flooding road', category: 'water_leak', status: 'pending', priority: 'critical', coordinates: [80.2800, 13.0600], address: 'Water Works Rd, Zone C', severity: 10, voteCount: 45 },
  { title: 'Sewage overflow near market', category: 'sewage', status: 'critical_neglect', priority: 'critical', coordinates: [80.2400, 13.0800], address: 'Market Area, Zone D', severity: 9, voteCount: 67 },
  { title: 'Road encroachment by vendor', category: 'encroachment', status: 'pending', priority: 'medium', coordinates: [80.2650, 13.0750], address: 'Gandhi Nagar, Zone B', severity: 5, voteCount: 8 },
  { title: 'Pothole causing accidents', category: 'pothole', status: 'resolved', priority: 'high', coordinates: [80.2720, 13.0810], address: 'NH45, Zone A', severity: 8, voteCount: 23 },
  { title: 'Illegal construction noise at night', category: 'noise', status: 'pending', priority: 'medium', coordinates: [80.2550, 13.0680], address: 'Residential Area, Zone C', severity: 6, voteCount: 5 },
  { title: 'Traffic signal malfunction', category: 'traffic', status: 'in_progress', priority: 'high', coordinates: [80.2710, 13.0840], address: 'Central Junction, Zone A', severity: 7, voteCount: 31 },
  { title: 'Broken drain causing flooding', category: 'sewage', status: 'escalated', priority: 'high', coordinates: [80.2480, 13.0760], address: 'Low-lying Area, Zone D', severity: 8, voteCount: 29 }
];

async function seed() {
  await mongoose.connect(MONGO_URI);
  console.log('Connected to MongoDB');

  await Promise.all([User.deleteMany(), Department.deleteMany(), Issue.deleteMany()]);
  console.log('Cleared existing data');

  // Create departments
  const createdDepts = await Department.insertMany(departments);
  console.log('Created departments');

  // Create users
  const hashedPassword = await bcrypt.hash('password123', 12);
  const users = await User.insertMany([
    { name: 'Admin User', email: 'admin@civicpulse.gov', password: hashedPassword, role: 'admin', points: 1000, badges: ['admin', 'founding_member'] },
    { name: 'Raj Kumar', email: 'citizen1@demo.com', password: hashedPassword, role: 'citizen', points: 340, reportsCount: 12, badges: ['civic_champion'] },
    { name: 'Priya Sharma', email: 'citizen2@demo.com', password: hashedPassword, role: 'citizen', points: 220, reportsCount: 8 },
    { name: 'Arjun Singh', email: 'citizen3@demo.com', password: hashedPassword, role: 'citizen', points: 180, reportsCount: 6 },
    { name: 'Meera Nair', email: 'citizen4@demo.com', password: hashedPassword, role: 'citizen', points: 450, reportsCount: 18, badges: ['civic_champion', 'issue_hunter'] },
    { name: 'Vikram Rajan', email: 'officer1@civic.gov', password: hashedPassword, role: 'officer', department: createdDepts[0]._id, negligenceScore: 2 },
    { name: 'Sunita Pillai', email: 'officer2@civic.gov', password: hashedPassword, role: 'officer', department: createdDepts[1]._id, negligenceScore: 0 },
    { name: 'Kamal Das', email: 'officer3@civic.gov', password: hashedPassword, role: 'officer', department: createdDepts[2]._id, negligenceScore: 8 },
  ]);
  console.log('Created users');

  // Create issues with realistic data
  const citizens = users.filter(u => u.role === 'citizen');
  for (let i = 0; i < sampleIssues.length; i++) {
    const s = sampleIssues[i];
    const dept = createdDepts.find(d => d.categories.includes(s.category));
    const reporter = citizens[i % citizens.length];
    const hoursAgo = [2, 30, 90, 200, 180, 5, 500, 20, 48, 120][i];
    const createdAt = new Date(Date.now() - hoursAgo * 60 * 60 * 1000);
    const resolvedAt = s.status === 'resolved' ? new Date(createdAt.getTime() + 48 * 60 * 60 * 1000) : undefined;

    await Issue.create({
      issueId: `CP-${(1000 + i).toString(36).toUpperCase()}`,
      title: s.title,
      description: `Detailed report: ${s.title}. This issue requires urgent attention from the concerned department.`,
      category: s.category,
      status: s.status,
      priority: s.priority,
      severity: s.severity,
      voteCount: s.voteCount,
      location: {
        type: 'Point',
        coordinates: s.coordinates,
        address: s.address,
        zone: `Zone ${['A','B','C','D'][i % 4]}`,
        city: 'Chennai',
        ward: `Ward ${10 + i}`
      },
      reporter: reporter._id,
      department: dept?._id,
      escalationLevel: s.status === 'escalated' ? 1 : s.status === 'critical_neglect' ? 3 : 0,
      aiAnalysis: {
        detectedCategory: s.category,
        confidence: 0.82 + Math.random() * 0.15,
        severity: s.severity,
        description: `AI detected ${s.category.replace('_', ' ')} issue`,
        tags: [s.category, 'civic-issue'],
        isFakeDetected: false,
        fakeConfidence: 0.03
      },
      timeline: [
        { status: 'pending', actor: reporter.name, note: 'Issue reported', timestamp: createdAt },
        ...(s.status !== 'pending' ? [{ status: s.status, actor: 'System', note: 'Status updated', timestamp: new Date(createdAt.getTime() + 12 * 60 * 60 * 1000) }] : [])
      ],
      escalationHistory: s.status === 'escalated' ? [{
        timestamp: new Date(createdAt.getTime() + 24 * 60 * 60 * 1000),
        from: 'Ward Officer',
        to: 'Zone Officer',
        reason: 'Unresolved for 24 hours',
        automatedBy: 'escalation-engine'
      }] : [],
      createdAt,
      resolvedAt,
      nextEscalationAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
      images: [{ url: `https://picsum.photos/800/600?random=${i + 1}`, type: 'before' }]
    });
  }
  console.log('Created issues');

  // Update department stats
  for (const dept of createdDepts) {
    const issues = await Issue.find({ department: dept._id });
    const resolved = issues.filter(i => i.status === 'resolved').length;
    await Department.findByIdAndUpdate(dept._id, {
      totalIssues: issues.length,
      resolvedIssues: resolved,
      pendingIssues: issues.length - resolved,
      negligenceScore: Math.floor(Math.random() * 10),
      performanceRating: (3 + Math.random() * 2).toFixed(1)
    });
  }

  console.log('\n✅ Seed completed!');
  console.log('\n📋 Demo Credentials:');
  console.log('Admin:   admin@civicpulse.gov / password123');
  console.log('Citizen: citizen1@demo.com / password123');
  console.log('Officer: officer1@civic.gov / password123');
  
  await mongoose.disconnect();
}

seed().catch(console.error);
