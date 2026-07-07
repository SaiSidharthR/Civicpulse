import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  timeout: 10000,
});

api.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

// ─── Mock data for demo without backend ───────────────────────────────────────
export const MOCK_ISSUES = [
  {
    _id: '1', issueId: 'CP-A1B2', title: 'Large pothole on MG Road causing accidents',
    category: 'pothole', status: 'critical_neglect', priority: 'critical', severity: 9, voteCount: 67,
    location: { coordinates: [80.2707, 13.0827], address: 'MG Road, Zone A, Chennai', zone: 'Zone A', ward: 'Ward 12' },
    reporter: { name: 'Raj Kumar', avatar: null },
    department: { name: 'Roads & Infrastructure' },
    createdAt: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString(),
    escalationLevel: 3, escalationHistory: [
      { timestamp: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), from: 'Ward Officer', to: 'Zone Officer', reason: 'Unresolved 24h', automatedBy: 'escalation-engine' },
      { timestamp: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), from: 'Zone Officer', to: 'City Commissioner', reason: 'Unresolved 72h', automatedBy: 'escalation-engine' },
      { timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), from: 'City Commissioner', to: 'State Authority', reason: 'Critical Neglect 7d', automatedBy: 'escalation-engine' }
    ],
    timeline: [
      { status: 'pending', actor: 'Raj Kumar', note: 'Issue reported', timestamp: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000) },
      { status: 'escalated', actor: 'System', note: 'Auto-escalated after 24h', timestamp: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
      { status: 'critical_neglect', actor: 'System', note: 'Critical Neglect - 7 days unresolved', timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000) }
    ],
    aiAnalysis: { detectedCategory: 'pothole', confidence: 0.94, severity: 9, tags: ['pothole', 'road-damage', 'accident-risk'] },
    images: [{ url: 'https://picsum.photos/800/600?random=10', type: 'before' }],
    description: 'Massive pothole approximately 2 feet wide near traffic signal. Multiple vehicles damaged. Very dangerous.',
    comments: []
  },
  {
    _id: '2', issueId: 'CP-C3D4', title: 'Garbage overflowing near Government School',
    category: 'garbage', status: 'in_progress', priority: 'high', severity: 7, voteCount: 28,
    location: { coordinates: [80.2500, 13.0700], address: 'School Street, Zone B, Chennai', zone: 'Zone B', ward: 'Ward 15' },
    reporter: { name: 'Meera Nair', avatar: null },
    department: { name: 'Solid Waste Management' },
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    escalationLevel: 1, escalationHistory: [
      { timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), from: 'Ward Officer', to: 'Zone Officer', reason: 'Unresolved 24h', automatedBy: 'escalation-engine' }
    ],
    timeline: [
      { status: 'pending', actor: 'Meera Nair', note: 'Issue reported', timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000) },
      { status: 'assigned', actor: 'Sunita Pillai', note: 'Assigned to cleanup team', timestamp: new Date(Date.now() - 1.5 * 24 * 60 * 60 * 1000) },
      { status: 'in_progress', actor: 'Sunita Pillai', note: 'Team dispatched', timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000) }
    ],
    aiAnalysis: { detectedCategory: 'garbage', confidence: 0.89, severity: 7, tags: ['garbage', 'waste', 'health-hazard'] },
    images: [{ url: 'https://picsum.photos/800/600?random=11', type: 'before' }],
    description: 'Overflowing garbage bins near school entrance. Health hazard for children. Multiple bins not collected for 5 days.',
    comments: [{ user: { name: 'Officer Sunita' }, text: 'Team has been dispatched. Cleanup expected within 2 hours.', role: 'officer', timestamp: new Date(Date.now() - 3 * 60 * 60 * 1000) }]
  },
  {
    _id: '3', issueId: 'CP-E5F6', title: 'Water pipeline burst flooding residential area',
    category: 'water_leak', status: 'pending', priority: 'critical', severity: 10, voteCount: 45,
    location: { coordinates: [80.2800, 13.0600], address: 'Water Works Rd, Zone C, Chennai', zone: 'Zone C', ward: 'Ward 8' },
    reporter: { name: 'Arjun Singh', avatar: null },
    department: { name: 'Water & Sewage Board' },
    createdAt: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
    escalationLevel: 0, escalationHistory: [],
    timeline: [{ status: 'pending', actor: 'Arjun Singh', note: 'Emergency water leak reported', timestamp: new Date(Date.now() - 3 * 60 * 60 * 1000) }],
    aiAnalysis: { detectedCategory: 'water_leak', confidence: 0.97, severity: 10, tags: ['water-leak', 'emergency', 'flooding'] },
    images: [{ url: 'https://picsum.photos/800/600?random=12', type: 'before' }],
    description: 'Major pipeline burst. Water flooding 3 streets. Homes affected. Requires immediate emergency response.',
    comments: []
  },
  {
    _id: '4', issueId: 'CP-G7H8', title: 'Streetlight not working — dark road for 3 weeks',
    category: 'streetlight', status: 'escalated', priority: 'high', severity: 6, voteCount: 19,
    location: { coordinates: [80.2600, 13.0900], address: 'Park Avenue, Zone A, Chennai', zone: 'Zone A', ward: 'Ward 11' },
    reporter: { name: 'Priya Sharma', avatar: null },
    department: { name: 'Electricity Department' },
    createdAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
    escalationLevel: 2, escalationHistory: [
      { timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), from: 'Ward Officer', to: 'Zone Officer', reason: 'Unresolved 24h', automatedBy: 'escalation-engine' },
      { timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), from: 'Zone Officer', to: 'City Commissioner', reason: 'Unresolved 72h', automatedBy: 'escalation-engine' }
    ],
    timeline: [
      { status: 'pending', actor: 'Priya Sharma', note: 'Streetlight failure reported', timestamp: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000) },
      { status: 'escalated', actor: 'System', note: 'Auto-escalated - City level', timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000) }
    ],
    aiAnalysis: { detectedCategory: 'streetlight', confidence: 0.85, severity: 6, tags: ['streetlight', 'safety', 'dark-road'] },
    images: [{ url: 'https://picsum.photos/800/600?random=13', type: 'before' }],
    description: '4 streetlights on Park Avenue have been non-functional for 3 weeks. Safety risk at night.',
    comments: []
  },
  {
    _id: '5', issueId: 'CP-I9J0', title: 'Sewage overflow near Central Market',
    category: 'sewage', status: 'resolved', priority: 'high', severity: 8, voteCount: 33,
    location: { coordinates: [80.2400, 13.0800], address: 'Market Area, Zone D, Chennai', zone: 'Zone D', ward: 'Ward 20' },
    reporter: { name: 'Raj Kumar', avatar: null },
    department: { name: 'Water & Sewage Board' },
    createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
    resolvedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    escalationLevel: 1, escalationHistory: [],
    timeline: [
      { status: 'pending', actor: 'Raj Kumar', note: 'Sewage overflow reported', timestamp: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000) },
      { status: 'assigned', actor: 'Kamal Das', note: 'Assigned to repair team', timestamp: new Date(Date.now() - 9 * 24 * 60 * 60 * 1000) },
      { status: 'resolved', actor: 'Kamal Das', note: 'Drain unblocked and cleaned', timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000) }
    ],
    aiAnalysis: { detectedCategory: 'sewage', confidence: 0.91, severity: 8, tags: ['sewage', 'drain', 'health-hazard'] },
    images: [
      { url: 'https://picsum.photos/800/600?random=14', type: 'before' },
      { url: 'https://picsum.photos/800/600?random=24', type: 'after' }
    ],
    resolutionProof: { image: 'https://picsum.photos/800/600?random=24', note: 'Drain cleared. Area sanitized.' },
    description: 'Sewage overflowing onto main market road. Multiple shop owners affected. Severe health hazard.',
    comments: []
  },
  {
    _id: '6', issueId: 'CP-K1L2', title: 'Traffic signal malfunction at busy junction',
    category: 'traffic', status: 'in_progress', priority: 'high', severity: 7, voteCount: 31,
    location: { coordinates: [80.2710, 13.0840], address: 'Central Junction, Zone A, Chennai', zone: 'Zone A', ward: 'Ward 10' },
    reporter: { name: 'Meera Nair', avatar: null },
    department: { name: 'Roads & Infrastructure' },
    createdAt: new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString(),
    escalationLevel: 1, escalationHistory: [],
    timeline: [{ status: 'pending', actor: 'Meera Nair', note: 'Signal malfunction reported', timestamp: new Date(Date.now() - 48 * 60 * 60 * 1000) }],
    aiAnalysis: { detectedCategory: 'traffic', confidence: 0.83, severity: 7, tags: ['traffic-signal', 'junction', 'safety'] },
    images: [{ url: 'https://picsum.photos/800/600?random=15', type: 'before' }],
    description: 'Traffic signal at Central Junction has been stuck on red for all sides. Massive traffic congestion.',
    comments: []
  }
];

export const MOCK_DEPARTMENTS = [
  { _id: 'd1', name: 'Roads & Infrastructure', code: 'ROADS', totalIssues: 34, resolvedIssues: 18, pendingIssues: 16, resolutionRate: 53, negligenceScore: 6, performanceRating: 3.2, avgResolutionTime: 82 },
  { _id: 'd2', name: 'Solid Waste Management', code: 'SWM', totalIssues: 28, resolvedIssues: 24, pendingIssues: 4, resolutionRate: 86, negligenceScore: 1, performanceRating: 4.6, avgResolutionTime: 28 },
  { _id: 'd3', name: 'Water & Sewage Board', code: 'WSB', totalIssues: 22, resolvedIssues: 10, pendingIssues: 12, resolutionRate: 45, negligenceScore: 9, performanceRating: 2.8, avgResolutionTime: 120 },
  { _id: 'd4', name: 'Electricity Department', code: 'ELEC', totalIssues: 18, resolvedIssues: 14, pendingIssues: 4, resolutionRate: 78, negligenceScore: 3, performanceRating: 4.1, avgResolutionTime: 36 },
  { _id: 'd5', name: 'Noise Control Cell', code: 'NCC', totalIssues: 9, resolvedIssues: 5, pendingIssues: 4, resolutionRate: 55, negligenceScore: 4, performanceRating: 3.5, avgResolutionTime: 48 }
];

export const MOCK_ANALYTICS = {
  overview: { total: 111, pending: 40, inProgress: 18, resolved: 47, critical: 6 },
  categoryStats: [
    { _id: 'pothole', count: 34 },
    { _id: 'garbage', count: 28 },
    { _id: 'water_leak', count: 18 },
    { _id: 'streetlight', count: 14 },
    { _id: 'sewage', count: 11 },
    { _id: 'traffic', count: 6 }
  ],
  monthlyTrend: [
    { _id: { month: 1 }, count: 32, resolved: 20 },
    { _id: { month: 2 }, count: 28, resolved: 18 },
    { _id: { month: 3 }, count: 35, resolved: 22 },
    { _id: { month: 4 }, count: 40, resolved: 24 },
    { _id: { month: 5 }, count: 38, resolved: 30 },
    { _id: { month: 6 }, count: 52, resolved: 38 }
  ],
  avgResolutionTime: 54.3
};

export const MOCK_LEADERBOARD = {
  topCitizens: [
    { _id: 'u1', name: 'Meera Nair', points: 450, badges: ['civic_champion', 'issue_hunter'], reportsCount: 18 },
    { _id: 'u2', name: 'Raj Kumar', points: 340, badges: ['civic_champion'], reportsCount: 12 },
    { _id: 'u3', name: 'Priya Sharma', points: 220, badges: [], reportsCount: 8 },
    { _id: 'u4', name: 'Arjun Singh', points: 180, badges: [], reportsCount: 6 },
    { _id: 'u5', name: 'Kavitha Reddy', points: 150, badges: [], reportsCount: 5 }
  ]
};

export default api;
